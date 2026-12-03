import axios from "axios";
import fs from "fs";
import FormData from "form-data";
import path from "path";

const ETSY_API_URL = "https://openapi.etsy.com/v3/application";

const getAuthHeaders = () => ({
  "x-api-key": `${process.env.ETSY_API_KEY}:${process.env.ETSY_SHARED_SECRET}`,
  Authorization: `Bearer ${process.env.ETSY_ACCESS_TOKEN}`,
});

const getEtsyHeaders = () => ({
  ...getAuthHeaders(),
  "Content-Type": "application/json",
});

// Renouvelle le token, met à jour la mémoire ET le fichier .env
const refreshAccessToken = async () => {
  const response = await axios.post(
    "https://api.etsy.com/v3/public/oauth/token",
    {
      grant_type: "refresh_token",
      client_id: process.env.ETSY_API_KEY,
      refresh_token: process.env.ETSY_REFRESH_TOKEN,
    },
    { headers: { "Content-Type": "application/json" } }
  );

  const { access_token, refresh_token } = response.data;
  process.env.ETSY_ACCESS_TOKEN = access_token;
  process.env.ETSY_REFRESH_TOKEN = refresh_token;

  try {
    let env = fs.readFileSync(".env", "utf8");
    env = env.replace(/^ETSY_ACCESS_TOKEN=.*$/m, `ETSY_ACCESS_TOKEN=${access_token}`);
    env = env.replace(/^ETSY_REFRESH_TOKEN=.*$/m, `ETSY_REFRESH_TOKEN=${refresh_token}`);
    fs.writeFileSync(".env", env);
  } catch (e) {
    console.error("Impossible d'écrire le .env:", e.message);
  }

  console.log("Token Etsy renouvelé");
};

// Toutes les requêtes passent ici : si 401, on renouvelle et on réessaie une fois
const etsyRequest = async (config) => {
  try {
    return await axios({ ...config, headers: getEtsyHeaders() });
  } catch (err) {
    if (err.response?.status === 401) {
      await refreshAccessToken();
      return await axios({ ...config, headers: getEtsyHeaders() });
    }
    throw err;
  }
};

const etsyError = (prefix, err) =>
  new Error(`${prefix}: ${JSON.stringify(err.response?.data) || err.message}`);

export const getEtsyShop = async () => {
  try {
    const response = await etsyRequest({
      method: "get",
      url: `${ETSY_API_URL}/shops/${process.env.ETSY_SHOP_ID}`,
    });
    return response.data;
  } catch (err) {
    throw etsyError("Erreur récupération boutique Etsy", err);
  }
};
const uploadEtsyImage = async (listingId, filename, rank) => {
  // Les images sont dans backend/uploads (le backend est lancé depuis le dossier backend)
  const filePath = path.join(process.cwd(), "uploads", path.basename(filename));
  if (!fs.existsSync(filePath)) {
    throw new Error(`Fichier introuvable: ${filePath}`);
  }

  // Le flux du fichier est consommé à chaque envoi : on reconstruit le formulaire à chaque tentative
  const send = () => {
    const form = new FormData();
    form.append("image", fs.createReadStream(filePath));
    form.append("rank", String(rank));
    return axios.post(
      `${ETSY_API_URL}/shops/${process.env.ETSY_SHOP_ID}/listings/${listingId}/images`,
      form,
      { headers: { ...getAuthHeaders(), ...form.getHeaders() } }
    );
  };

  try {
    return await send();
  } catch (err) {
    if (err.response?.status === 401) {
      await refreshAccessToken();
      return await send();
    }
    throw err;
  }
};

export const publishToEtsy = async (product) => {
  try {
    const response = await etsyRequest({
      method: "post",
      url: `${ETSY_API_URL}/shops/${process.env.ETSY_SHOP_ID}/listings`,
      data: {
        quantity: product.quantity,
        title: product.title,
        description: product.description || "Produit de qualité, expédition rapide.",
        price: product.price,
        who_made: "i_did",
        when_made: "2020_2026",
        taxonomy_id: Number(process.env.ETSY_TAXONOMY_ID),
        shipping_profile_id: Number(process.env.ETSY_SHIPPING_PROFILE_ID),
        readiness_state_id: Number(process.env.ETSY_READINESS_STATE_ID),
        state: "draft",
      },
    });

    const listingId = response.data.listing_id;

    // Envoi des images (10 maximum)
    const images = (product.images || []).slice(0, 10);
    let imagesUploaded = 0;
    const imageErrors = [];

    for (let i = 0; i < images.length; i++) {
      try {
        await uploadEtsyImage(listingId, images[i], i + 1);
        imagesUploaded++;
      } catch (err) {
        imageErrors.push(
          `${images[i]}: ${JSON.stringify(err.response?.data) || err.message}`
        );
      }
    }

    return {
      success: true,
      listing_id: listingId,
      url: `https://www.etsy.com/listing/${listingId}`,
      title: product.title,
      platform: "Etsy",
      images_uploaded: imagesUploaded,
      image_errors: imageErrors,
    };
  } catch (err) {
    throw etsyError("Erreur publication Etsy", err);
  }
};

export const updateEtsyStock = async (listingId, quantity) => {
  try {
    // 1. Lire l'inventaire actuel de l'annonce
    const inv = await etsyRequest({
      method: "get",
      url: `${ETSY_API_URL}/listings/${listingId}/inventory`,
    });
    const data = inv.data;

    // 2. Reconstruire les produits avec la nouvelle quantité
    const products = data.products
      .filter((p) => !p.is_deleted)
      .map((p) => {
        const product = {
          sku: p.sku || "",
          offerings: p.offerings
            .filter((o) => !o.is_deleted)
            .map((o) => {
              const offering = {
                price: o.price.amount / o.price.divisor,
                quantity,
                is_enabled: o.is_enabled,
              };
              if (o.readiness_state_id) {
                offering.readiness_state_id = o.readiness_state_id;
              }
              return offering;
            }),
        };
        if (p.property_values?.length) {
          product.property_values = p.property_values.map((v) => ({
            property_id: v.property_id,
            value_ids: v.value_ids,
            property_name: v.property_name,
            values: v.values,
            ...(v.scale_id ? { scale_id: v.scale_id } : {}),
          }));
        }
        return product;
      });

    // 3. Réécrire l'inventaire
    const response = await etsyRequest({
      method: "put",
      url: `${ETSY_API_URL}/listings/${listingId}/inventory`,
      data: {
        products,
        price_on_property: data.price_on_property || [],
        quantity_on_property: data.quantity_on_property || [],
        sku_on_property: data.sku_on_property || [],
      },
    });
    return response.data;
  } catch (err) {
    throw etsyError("Erreur mise à jour stock Etsy", err);
  }
};
export const deleteEtsyListing = async (listingId) => {
  try {
    await etsyRequest({
      method: "delete",
      url: `${ETSY_API_URL}/listings/${listingId}`,
    });
    return { success: true };
  } catch (err) {
    throw etsyError("Erreur suppression Etsy", err);
  }
};