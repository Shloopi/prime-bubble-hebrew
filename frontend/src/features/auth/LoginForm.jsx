import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Field from "../../components/ui/Field";
import { useLogin } from "./useLogin";
import styles from "./LoginForm.module.css";

function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const { submit, loading, error } = useLogin();
  const [values, setValues] = useState({ username: "jdoe", password: "Password123!" });

  const from = location.state?.from?.pathname ?? "/dashboard";

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    await submit(values);
    navigate(from, { replace: true });
  };

  return (
    <Card
      className={styles.panel}
    >
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.fieldStack}>
          <Field
            className={styles.inputControl}
            label="שם משתמש"
            placeholder="הזן שם משתמש"
            autoComplete="username"
            dir="ltr"
            {...{
              name: "username",
              value: values.username,
              onChange: handleChange,
            }}
          />
          <Field
            className={styles.inputControl}
            label="סיסמה"
            type="password"
            placeholder="הזן סיסמה"
            autoComplete="current-password"
            dir="ltr"
            {...{
              name: "password",
              value: values.password,
              onChange: handleChange,
            }}
          />
          {error ? <p className={styles.error}>{error}</p> : null}
        </div>

        <div className={styles.submitRow}>
          <Button fullWidth disabled={loading} type="submit">
            {loading ? "מתחבר..." : "כניסה"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default LoginForm;
