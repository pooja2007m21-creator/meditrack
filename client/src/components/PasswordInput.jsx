// Password field with a show / hide button.
import { useState } from "react";
import InputField from "./InputField.jsx";
import Icon from "./Icon.jsx";

function PasswordInput(props) {
  const [show, setShow] = useState(false);

  return (
    <InputField
      {...props}
      icon="lock"
      type={show ? "text" : "password"}
      right={
        <button
          type="button"
          className="icon-btn"
          onClick={() => setShow(!show)}
          aria-label={show ? "Hide password" : "Show password"}
        >
          <Icon name={show ? "eyeOff" : "eye"} size={18} />
        </button>
      }
    />
  );
}

export default PasswordInput;
