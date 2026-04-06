import styles from "./EmptyState.module.css";

function EmptyState({ title, description }) {
  return (
    <div className={styles.emptyState}>
      <div className={styles.bubble} />
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

export default EmptyState;
