import { publishToEbay } from '../services/ebayService.js';
import Product from '../models/Product.js';

export const publishProduct = async (req, res) => {
  try {
    const { productId } = req.body;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Produit introuvable' });
    }

    const result = await publishToEbay(product);

    await Product.findByIdAndUpdate(productId, {
      ebayOfferId: String(result.offer_id),
      ebayListingId: String(result.listing_id),
      marketplace: 'eBay',
    });

    res.json({
      success: true,
      message: `"${product.title}" publié sur eBay (Sandbox)`,
      listing_id: result.listing_id,
      url: result.url,
    });
  } catch (err) {
    console.error('Erreur publication eBay:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};