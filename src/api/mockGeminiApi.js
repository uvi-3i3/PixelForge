/**
 * Mocks a call to the Gemini API.
 * @param {string} prompt The user's text prompt.
 * @param {string} image The base64 or URL of the source image.
 * @param {string} mask Optional: The base64 or URL of the mask data.
 * @returns {Promise<string>} A promise that resolves to a placeholder image URL.
 */
export async function callGeminiApi(prompt, image, mask) {
  console.log("--- Mock API Call ---");
  console.log("Prompt:", prompt);
  console.log("Image URL length:", image?.length);
  console.log("Mask Data URL length:", mask?.length);
  console.log("---------------------");

  // Simulate a 2-second network delay
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Create a dynamic placeholder text
  const displayText = prompt.length > 20 ? prompt.substring(0, 17) + "..." : prompt;
  const placeholderUrl = `https://placehold.co/1024x768/1a1a1a/f0f0f0?text=AI Result for:\n'${displayText}'`;

  return placeholderUrl;
}
