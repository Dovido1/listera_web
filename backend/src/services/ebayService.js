import axios from "axios";
import fs from "fs";

const getApi = () =>
  process.env.EBAY_ENV === "production"
    ? "https://api.ebay.com"
    : "https://api.sandbox.ebay.com";

const SCOPES = [
  "https://api.ebay.com/oauth/api_scope/sell.inventory",
  "https://api.ebay.com/oauth/api_scope/sell.account",
].join(" ");

// Renouvelle le token (valable ~2 h) et l'écrit dans le .env, entre guillemets
const refreshEbayToken = async () => {
  const basic = Buffer.from(
    `${process.env.EBAY_APP_ID}:${process.env.EBAY_CERT_ID}`
  ).toString("base64");

  const response = await axios.post(
    `${getApi()}/identity/v1/oauth2/token`,
    new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: process.env.EBAY_REFRESH_TOKEN,
      scope: SCOPES,
    }).toString(),
    {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Authorization: `Basic ${basic}`,
      },
    }
  );

  process.env.EBAY_ACCESS_TOKEN = response.data.access_token;
  try {
    let env = fs.readFileSync(".env", "utf8");
    env = env.replace(
      /^EBAY_ACCESS_TOKEN=.*$/m,
      () => `EBAY_ACCESS_TOKEN="${response.data.access_token}"`
    );
    fs.writeFileSync(".env", env);
  } catch (e) {
    console.error("Impossible d'écrire le .env:", e.message);
  }
  console.log("Token eBay renouvelé");
};

// Toutes les requêtes passent ici : si 401, on renouvelle et on réessaie une fois
const ebayRequest = async (config) => {
  const build = () =>
    axios({
      ...config,
      url: `${getApi()}${config.url}`,
      headers: {
        Authorization: `Bearer ${process.env.EBAY_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
        "Content-Language": "en-US",
        "X-EBAY-C-MARKETPLACE-ID": "EBAY_US",
      },
    });
  try {
    return await build();
  } catch (err) {
    if (err.response?.status === 401) {
      await refreshEbayToken();
      return await build();
    }
    throw err;
  }
};

const ebayError = (prefix, err) =>
  new Error(`${prefix}: ${JSON.stringify(err.response?.data) || err.message}`);

export const publishToEbay = async (product) => {
  try {
    const sku = String(product._id);

    // Images : eBay n'accepte que des adresses publiques en HTTPS
    const imageUrls = (product.images || []).filter((i) => /^https:\/\//.test(i));
    if (!imageUrls.length && process.env.EBAY_TEST_IMAGE_URL) {
      imageUrls.push(process.env.EBAY_TEST_IMAGE_URL);
    }
    if (!imageUrls.length) {
      throw new Error("Aucune image publique (HTTPS) pour ce produit");
    }

    // 1. Créer ou remplacer l'article
    await ebayRequest({
      method: "put",
      url: `/sell/inventory/v1/inventory_item/${sku}`,
      data: {
        product: {
          title: product.title,
          description: product.description || product.title,
          aspects: {
            Brand: ["Unbranded"],
            Color: ["Black"],
            Model: ["Test Model"],
            "Storage Capacity": ["128 GB"],
          },
          imageUrls,
        },
        condition: "NEW",
        availability: {
          shipToLocationAvailability: {
            quantity: Math.max(Number(product.quantity) || 0, 0),
          },
        },
      },
    });

    // 2. Créer l'offre (ou mettre à jour celle qui existe déjà pour ce SKU)
    const offerBody = {
      sku,
      marketplaceId: "EBAY_US",
      format: "FIXED_PRICE",
      availableQuantity: Math.max(Number(product.quantity) || 0, 0),
      categoryId: process.env.EBAY_CATEGORY_ID,
      listingDescription: product.description || product.title,
      listingPolicies: {
        fulfillmentPolicyId: process.env.EBAY_FULFILLMENT_POLICY_ID,
        paymentPolicyId: process.env.EBAY_PAYMENT_POLICY_ID,
        returnPolicyId: process.env.EBAY_RETURN_POLICY_ID,
      },
      pricingSummary: {
        price: { currency: "USD", value: Number(product.price).toFixed(2) },
      },
      merchantLocationKey: process.env.EBAY_MERCHANT_LOCATION_KEY,
    };

    let offerId;
    try {
      const existing = await ebayRequest({
        method: "get",
        url: `/sell/inventory/v1/offer`,
        params: { sku, marketplace_id: "EBAY_US" },
      });
      offerId = existing.data.offers?.[0]?.offerId;
    } catch (e) {
      if (e.response?.status !== 404) throw e;
    }

    if (offerId) {
      await ebayRequest({
        method: "put",
        url: `/sell/inventory/v1/offer/${offerId}`,
        data: offerBody,
      });
    } else {
      const created = await ebayRequest({
        method: "post",
        url: `/sell/inventory/v1/offer`,
        data: offerBody,
      });
      offerId = created.data.offerId;
    }

    // 3. Publier l'offre : eBay renvoie l'identifiant de l'annonce active
    const published = await ebayRequest({
      method: "post",
      url: `/sell/inventory/v1/offer/${offerId}/publish`,
    });

    const listingId = published.data.listingId;
    return {
      success: true,
      listing_id: listingId,
      offer_id: offerId,
      url: `https://sandbox.ebay.com/itm/${listingId}`,
      title: product.title,
      platform: "eBay",
    };
  } catch (err) {
    throw ebayError("Erreur publication eBay", err);
  }
};
export const updateEbayStock = async (sku, offerId, quantity) => {
  try {
    const response = await ebayRequest({
      method: "post",
      url: "/sell/inventory/v1/bulk_update_price_quantity",
      data: {
        requests: [
          {
            sku,
            shipToLocationAvailability: { quantity },
            offers: [{ offerId, availableQuantity: quantity }],
          },
        ],
      },
    });

    const result = response.data.responses?.[0];
    if (result && result.statusCode >= 300) {
      throw new Error(JSON.stringify(result.errors || result));
    }
    return result;
  } catch (err) {
    throw ebayError("Erreur mise à jour stock eBay", err);
  }
};
export const deleteEbayListing = async (sku, offerId) => {
  // 1. Terminer l'annonce (échoue sans gravité si l'offre n'est pas publiée)
  if (offerId) {
    try {
      await ebayRequest({
        method: "post",
        url: `/sell/inventory/v1/offer/${offerId}/withdraw`,
        data: {},
      });
    } catch (err) {
      console.log(
        "Retrait de l'offre ignoré :",
        err.response?.status,
        JSON.stringify(err.response?.data)
      );
    }

    // 2. Supprimer l'offre
    try {
      await ebayRequest({
        method: "delete",
        url: `/sell/inventory/v1/offer/${offerId}`,
      });
    } catch (err) {
      if (err.response?.status !== 404) {
        throw ebayError("Erreur suppression offre eBay", err);
      }
    }
  }

  // 3. Supprimer l'article
  try {
    await ebayRequest({
      method: "delete",
      url: `/sell/inventory/v1/inventory_item/${sku}`,
    });
  } catch (err) {
    if (err.response?.status !== 404) {
      throw ebayError("Erreur suppression article eBay", err);
    }
  }

  return { success: true };
};