import { useState } from "react";
import { getPictureUrl } from "../api/employeeApi";

export default function ProfilePicture({
  picture,
  size = 48
}) {
  const url = getPictureUrl(picture);

  const [failedUrl, setFailedUrl] = useState("");

  const style = {
    width: size,
    height: size,
    objectFit: "cover",
    borderRadius: "50%"
  };

  if (!url || failedUrl === url) {
    return (
      <div
        style={style}
        className="bg-secondary-subtle d-inline-flex
        align-items-center justify-content-center"
        role="img"
        aria-label="No profile picture"
      >
        <svg
          width={size * 0.55}
          height={size * 0.55}
          viewBox="0 0 24 24"
          fill="currentColor"
          className="text-secondary"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M4 22v-3a8 8 0 0 1 16 0v3z" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={url}
      alt="Employee profile"
      style={style}
      onError={() => setFailedUrl(url)}
    />
  );
}