import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const image = formData.get("image");

    if (!image || !(image instanceof Blob)) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    // Forward to Flask prediction service
    const flaskForm = new FormData();
    flaskForm.append("image", image);

    const flaskRes = await fetch("http://localhost:5001/predict", {
      method: "POST",
      body: flaskForm,
    });

    if (!flaskRes.ok) {
      const errText = await flaskRes.text();
      return NextResponse.json(
        { error: `Prediction service error: ${errText}` },
        { status: 502 }
      );
    }

    const data = await flaskRes.json();
    return NextResponse.json(data);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `Failed to connect to prediction service: ${message}` },
      { status: 503 }
    );
  }
}
