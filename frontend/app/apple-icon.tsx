import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#231f20",
        }}
      >
        <div
          style={{
            width: 136,
            height: 136,
            borderRadius: 16,
            background: "#3f8956",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#e8f0e6",
            fontSize: 104,
            fontWeight: 700,
          }}
        >
          E
        </div>
      </div>
    ),
    size,
  );
}
