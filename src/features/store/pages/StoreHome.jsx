import { Link } from 'react-router-dom'
import useStoreStats from '../hooks/useStoreStats'
import usePublicShops from '../hooks/usePublicShops'
import useStoreProducts from '../hooks/useStoreProducts'
import ShopCard from '../components/ShopCard'
import StoreProductCard from '../components/StoreProductCard'
import theme from '../styles/theme.module.css'
import styles from '../styles/StoreHome.module.css'

export default function StoreHome() {
  const { shopsCount = 0, productsCount = 0 } = useStoreStats()
  const { items: shops = [] } = usePublicShops({ limit: 8 })
  const { items: products = [] } = useStoreProducts({ limit: 8 })

  return (
    <div className={`${theme.storeTheme} ${styles.storeHome}`}>
      <section className={styles.storeHero} aria-labelledby="store-hero-title">
        <h1 id="store-hero-title" className={styles.storeHeroTitle}>
          Le marché des entrepreneurs africains
        </h1>
        <p className={styles.storeHeroSubtitle}>
          {shopsCount} boutiques · {productsCount} produits
        </p>
        <div className={styles.storeHeroActions}>
          <Link to="/boutiques" className={`${styles.storeBtn} ${styles.storeBtnPrimary}`}>
            Explorer les boutiques
          </Link>
          <Link to="/vendeur/creer" className={`${styles.storeBtn} ${styles.storeBtnSecondary}`}>
            Devenir vendeur
          </Link>
        </div>
      </section>

      <section className={styles.storeSection} aria-labelledby="store-shops-title">
        <div className={styles.storeSectionHead}>
          <h2 id="store-shops-title" className={styles.storeSectionTitle}>
            Boutiques à découvrir
          </h2>
          <Link to="/boutiques" className={styles.storeSectionLink}>
            Tout voir
          </Link>
        </div>

        {shops.length > 0 ? (
          <div className={`${styles.storeGrid} ${styles.storeGridShops}`}>
            {shops.map((shop) => (
              <ShopCard key={shop.id} shop={shop} />
            ))}
          </div>
        ) : (
          <p className={styles.storeEmpty}>Aucune boutique à afficher pour le moment.</p>
        )}
      </section>

      <section className={styles.storeSection} aria-labelledby="store-products-title">
        <div className={styles.storeSectionHead}>
          <h2 id="store-products-title" className={styles.storeSectionTitle}>
            Produits populaires
          </h2>
          <Link to="/produits" className={styles.storeSectionLink}>
            Tout voir
          </Link>
        </div>

        {products.length > 0 ? (
          <div className={`${styles.storeGrid} ${styles.storeGridProducts}`}>
            {products.map((product) => (
              <StoreProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <p className={styles.storeEmpty}>Aucun produit à afficher pour le moment.</p>
        )}
      </section>
    </div>
  )
}