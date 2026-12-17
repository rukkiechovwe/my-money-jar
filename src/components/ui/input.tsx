import { forwardRef, useState } from "react";
import cn from "classnames";
import { BsEye, BsEyeSlash } from "react-icons/bs";

type InputProps = {
  label: string;
  inputName: string;
  placeholder: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  className?: string;
  [key: string]: any;
};

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      inputName,
      placeholder,
      className,
      required = false,
      disabled,
      error,
      type,
      ...rest
    },
    ref,
  ) => {
    // Password fields get an eye button to show or hide what was typed.
    const isPassword = type === "password";
    const [shown, setShown] = useState(false);
    return (
      <div className={cn("relative w-full", className)}>
        <label
          htmlFor={inputName}
          className="absolute top-4 left-4 z-10 text-xs text-gray-500"
        >
          {label}
        </label>
        <div className="relative">
          <input
            ref={ref}
            type={isPassword && shown ? "text" : type}
            name={inputName}
            id={inputName}
            required={required}
            placeholder={placeholder}
            className={cn(
              "bg-gray-100 text-gray-600 text-sm sm:text-base border outline-primary-600 h-[73px] w-full px-4 rounded-[20px] pt-5 pb-0",
              disabled ? "cursor-not-allowed bg-gray-200" : "",
              isPassword && "pr-14",
            )}
            disabled={disabled}
            {...rest}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShown((s) => !s)}
              disabled={disabled}
              aria-label={shown ? "Hide password" : "Show password"}
              aria-pressed={shown}
              aria-controls={inputName}
              className="absolute right-2 top-1/2 -translate-y-1/2 size-10 flex items-center justify-center rounded-full text-gray-500 hover:bg-gray-200 hover:text-gray-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600"
            >
              {shown ? (
                <BsEyeSlash size={18} aria-hidden />
              ) : (
                <BsEye size={18} aria-hidden />
              )}
            </button>
          )}
        </div>
        {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;
