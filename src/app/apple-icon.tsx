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
          background: "#141413",
        }}
      >
        <div
          style={{
            position: "relative",
            width: 104,
            height: 104,
            borderRadius: 30,
            border: "12px solid #FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 9999,
              border: "12px solid #FFFFFF",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 6,
              right: 6,
              width: 18,
              height: 18,
              borderRadius: 9999,
              background: "#E11D48",
            }}
          />
        </div>
      </div>
    ),
    size
  );
}
