import { classNames } from "../../utils/classNames";
import styles from "./Button.module.css";

function Button({
  children,
  className,
  variant = "primary",
  fullWidth = false,
  ...props
}) {
  return (
    <button
      className={classNames(
        styles.button,
        styles[variant],
        fullWidth ? styles.fullWidth : "",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
