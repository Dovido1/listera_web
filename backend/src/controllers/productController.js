import Product from "../models/Product.js";
import User from '../models/user.js';
import { sendOutOfStockEmail, sendLowStockEmail } from '../services/emailService.js';
import { updateEtsyStock, deleteEtsyListing } from '../services/etsyService.js';
import { updateEbayStock, deleteEbayListing } from '../services/ebayService.js';

// Ajouter un produit
export const createProduct = async (req, res) => {
  try {
    const { title, description, price, quantity, marketplace, images } = req.body;
    const newProduct = new Product({
      title,
      description,
      price,
      quantity,
      marketplace,
      images: images || [],
      userId: req.user.id
    });
    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

// Récupérer tous les produits de l’utilisateur
export const getProducts = async (req, res) => {
  try {
    const products = await Product.find({ userId: req.user.id });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

// Mettre à jour un produit
export const updateProduct = async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    // Vérification stock après mise à jour
    if (updated && req.body.quantity !== undefined) {
      const user = await User.findById(req.user.id);

      if (updated.quantity === 0) {
        // Rupture de stock
        try {
          await sendOutOfStockEmail(
            user.email,
            user.name,
            updated.title
          );
        } catch (emailError) {
          console.error('Erreur email rupture:', emailError);
        }
      } else if (updated.quantity <= 3) {
        // Stock faible
        try {
          await sendLowStockEmail(
            user.email,
            user.name,
            updated.title,
            updated.quantity
          );
        } catch (emailError) {
          console.error('Erreur email stock faible:', emailError);
        }
      }
    }

    // Synchronisation du stock avec Etsy
    if (updated && updated.etsyListingId && req.body.quantity !== undefined) {
      if (updated.quantity >= 1) {
        try {
          await updateEtsyStock(updated.etsyListingId, updated.quantity);
          console.log('Synchro Etsy | etsyListingId:', updated?.etsyListingId, '| quantité:', updated?.quantity);
          console.log(`Stock Etsy synchronisé : ${updated.title} → ${updated.quantity}`);
        } catch (err) {
          console.error('Synchro Etsy échouée:', err.message);
        }
      } else {
        console.log(`Quantité 0 pour ${updated.title} : non envoyée à Etsy`);
      }
    }
        // Synchronisation du stock avec eBay
    if (updated && updated.ebayOfferId && req.body.quantity !== undefined) {
      try {
        await updateEbayStock(String(updated._id), updated.ebayOfferId, updated.quantity);
        console.log(`Stock eBay synchronisé : ${updated.title} → ${updated.quantity}`);
      } catch (err) {
        console.error('Synchro eBay échouée:', err.message);
      }
    }

    res.json(updated);
  } catch (err) {
    console.error('Erreur updateProduct:', err);
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};

// Supprimer un produit
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Produit introuvable' });
    }

    console.log('Suppression | ebayOfferId:', product.ebayOfferId, '| etsyListingId:', product.etsyListingId, '| marketplace:', product.marketplace);

    // Suppression de l'annonce Etsy liée, si elle existe
    if (product.etsyListingId) {
      try {
        await deleteEtsyListing(product.etsyListingId);
        console.log(`Annonce Etsy supprimée : ${product.title}`);
      } catch (err) {
        console.error('Suppression Etsy échouée:', err.message);
      }
    }

    // Suppression de l'annonce eBay liée, si elle existe
    if (product.ebayOfferId) {
      try {
        await deleteEbayListing(String(product._id), product.ebayOfferId);
        console.log(`Annonce eBay supprimée : ${product.title}`);
      } catch (err) {
        console.error('Suppression eBay échouée:', err.message);
      }
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Produit supprimé' });
  } catch (err) {
    console.error('Erreur deleteProduct:', err);
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};