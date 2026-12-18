// One labelled input with optional icon, error text and right-side button.
// `as="textarea"` turns it into a text area.
import Icon from "./Icon.jsx";

function InputField({ label, id, icon, error, hint, right, as = "input", ...props }) {
  const Tag = as;
  return (
    <div className={`field ${error ? "has-error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <div className={`input-wrap ${icon ? "with-icon" : ""} ${right ? "with-right" : ""} ${as === "textarea" ? "is-textarea" : ""}`}>
        {icon && <span className="input-icon"><Icon name={icon} size={18} /></span>}
        <Tag id={id} aria-invalid={error ? "true" : "false"} {...props} />
        {right && <span className="input-right">{right}</span>}
      </div>
      {error ? (
        <span className="field-error" role="alert">{error}</span>
      ) : hint ? (
        <span className="field-hint">{hint}</span>
      ) : null}
    </div>
  );
}

export default InputField;
