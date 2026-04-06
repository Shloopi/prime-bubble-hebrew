import { classNames } from "../../utils/classNames";
import styles from "./Card.module.css";

function Card({ title, description, action, className, children }) {
  return (
    <section className={classNames(styles.card, className)}>
      {(title || action || description) && (
        <header className={styles.header}>
          <div>
            {title ? <h2 className={styles.title}>{title}</h2> : null}
            {description ? <p className={styles.description}>{description}</p> : null}
          </div>
          {action ? <div>{action}</div> : null}
        </header>
      )}
      <div>{children}</div>
    </section>
  );
}

export default Card;
