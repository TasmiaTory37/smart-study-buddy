const Button = ({
  children,
  className = "",
  ...props
}) => {
  return (
    <button
      className={`
        rounded-xl
        bg-[#6C63FF]
        px-5 py-3
        font-medium
        text-white
        transition
        hover:scale-[1.02]
        hover:bg-[#7C73FF]
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;