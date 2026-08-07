import axios from "axios";
import { NextResponse } from "next/server";

export async function POST(req) {
  const { model, msg, parentModel } = await req.json();

  try {
    const response = await axios.post(
      "https://kravixstudio.com/api/v1/chat",
      { message: msg, aiModel: model, outputType: "text" },
      {
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + process.env.KRAVIXSTUDIO_API_KEY
        }
      }
    );

    console.log("Kravix success:", response.data);
    return NextResponse.json({ ...response.data, model: parentModel });

  } catch (err) {
    console.error("Kravix API error for model:", model);
    console.error("Status:", err.response?.status);
    console.error("Data:", JSON.stringify(err.response?.data));
    console.error("Message:", err.message);
    return NextResponse.json(
      { error: err.response?.data || err.message },
      { status: err.response?.status || 500 }
    );
}
}