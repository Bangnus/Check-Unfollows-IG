import { ImageResponse } from "next/og";

export const alt = "Check Unfollows IG — Password-free Instagram unfollow checker";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#FAF8F5",
          color: "#141413",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 24,
              background: "#141413",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                position: "relative",
                width: 58,
                height: 58,
                borderRadius: 17,
                border: "7px solid #FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 9999,
                  border: "7px solid #FFFFFF",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  top: 3,
                  right: 3,
                  width: 10,
                  height: 10,
                  borderRadius: 9999,
                  background: "#E11D48",
                }}
              />
            </div>
          </div>
          <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: "-0.02em" }}>
            Check Unfollows IG
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div
            style={{
              fontSize: 76,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              maxWidth: 980,
            }}
          >
            See who doesn&apos;t follow you back on Instagram
          </div>

          <div style={{ display: "flex", width: 1056, height: 22, borderRadius: 9999, overflow: "hidden", background: "#F3F0EA" }}>
            <div style={{ width: "79%", height: "100%", background: "#15803D" }} />
            <div style={{ width: "21%", height: "100%", background: "#E11D48" }} />
          </div>
        </div>

        <div style={{ display: "flex", gap: 16, fontSize: 28, color: "#57534E" }}>
          <span>No password</span>
          <span style={{ color: "#D6D3CD" }}>·</span>
          <span>Runs 100% in your browser</span>
          <span style={{ color: "#D6D3CD" }}>·</span>
          <span>Mobile &amp; desktop</span>
        </div>
      </div>
    ),
    size
  );
}
