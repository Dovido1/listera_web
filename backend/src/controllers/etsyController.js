import { publishToEtsy, getEtsyShop, updateEtsyStock, deleteEtsyListing } from '../services/etsyService.js';
import Product from '../models/Product.js';

// Récupérer infos boutique Etsy
export const getShop = async (req, res) => {
  try {
    const shop = await getEtsyShop();
    res.json({ success: true, shop });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Publier un produit sur Etsy
export const publishProduct = async (req, res) => {
  try {
    const { productId } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Produit introuvable" });
    }

    const result = await publishToEtsy(product);

    await Product.findByIdAndUpdate(productId, {
      etsyListingId: String(result.listing_id),
      marketplace: 'Etsy',
    });

    res.json({
      success: true,
      message: `"${product.title}" publié sur Etsy (brouillon)`,
      listing_id: result.listing_id,
      url: result.url,
      images_uploaded: result.images_uploaded,
      image_errors: result.image_errors,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Mettre à jour le stock Etsy
export const updateStock = async (req, res) => {
  try {
    const { listingId, quantity } = req.body;
    const result = await updateEtsyStock(listingId, quantity);
    res.json({ success: true, result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Supprimer une annonce Etsy
export const deleteListing = async (req, res) => {
  try {
    const { listingId } = req.params;
    await deleteEtsyListing(listingId);
    res.json({ success: true, message: "Annonce supprimée de Etsy" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};