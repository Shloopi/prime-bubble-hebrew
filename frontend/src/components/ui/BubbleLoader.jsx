import styles from "./BubbleLoader.module.css";

function BubbleLoader({ title = "טוען", subtitle = "נא להמתין..." }) {
  return (
    <div className={styles.loader}>
      <div className={styles.bubbles} aria-hidden="true">
        <span className={styles.bubbleLg} />
        <span className={styles.bubbleMd} />
        <span className={styles.bubbleSm} />
      </div>
      <div className={styles.copy}>
        <strong>{title}</strong>
        <span>{subtitle}</span>
      </div>
    </div>
  );
}

export default BubbleLoader;
