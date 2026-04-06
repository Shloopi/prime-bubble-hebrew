import styles from "./Field.module.css";

function Field({
  label,
  hint,
  error,
  as = "input",
  className,
  ...props
}) {
  const Control = as;

  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      <Control className={`${styles.control} ${className ?? ""}`.trim()} {...props} />
      {hint ? <span className={styles.hint}>{hint}</span> : null}
      {error ? <span className={styles.error}>{error}</span> : null}
    </label>
  );
}

export default Field;
