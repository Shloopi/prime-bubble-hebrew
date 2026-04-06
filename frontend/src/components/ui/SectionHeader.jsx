import styles from "./SectionHeader.module.css";

function SectionHeader({ eyebrow, title, description, actions }) {
  return (
    <div className={styles.header}>
      <div>
        {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
        <h2 className={styles.title}>{title}</h2>
        {description ? <p className={styles.description}>{description}</p> : null}
      </div>
      {actions ? <div>{actions}</div> : null}
    </div>
  );
}

export default SectionHeader;
