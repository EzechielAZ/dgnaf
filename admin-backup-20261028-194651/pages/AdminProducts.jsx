import ProductManager from '../components/ProductManager'
import styles from './AdminProducts.module.css'

export default function AdminProducts() {
  return (
    <div>
      <header className={styles.header}>
        <h1 className={styles.title}>Produits</h1>
        <p className={styles.subtitle}>Gerez le catalogue produits</p>
      </header>
      <ProductManager />
    </div>
  )
}
