// Colored square with the first letter of a name (companies and people).
// The color is computed from the name, so a company always gets the same color.

// Dark enough colors so the white letter stays readable
const AVATAR_COLORS = ["#5444f5", "#087f5b", "#d9480f", "#a61e4d", "#1864ab", "#5f3dc4", "#0b7285", "#862e9c"];

function pickColor(name) {
  // Add the character codes of the name and use the total to pick a color
  let total = 0;
  for (const character of name) {
    total += character.charCodeAt(0);
  }
  return AVATAR_COLORS[total % AVATAR_COLORS.length];
}

// size: "small", "medium" or "large"
export default function Avatar({ name, size = "medium" }) {
  const safeName = name && name.trim() ? name.trim() : "?";
  const initial = safeName.charAt(0).toUpperCase();

  return (
    // aria-hidden: the name is always written next to the avatar
    <span className={`avatar avatar--${size}`} style={{ backgroundColor: pickColor(safeName) }} aria-hidden="true">
      {initial}
    </span>
  );
}
