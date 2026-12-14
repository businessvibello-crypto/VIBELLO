const MAX_PROMPT_LENGTH = 2500;

function sendError(res, status, message) {
    return res.status(status).json({ error: message });
}

function normalizeApp(app) {
    if (!app || typeof app !== "object" || !Array.isArray(app.screens)) {
        throw new Error("The generated app response has an invalid format.");
    }

    const screens = app.screens
        .slice(0, 6)
        .map((screen) => ({
            name: String(screen.name || "Screen").slice(0, 32),
            title: String(screen.title || screen.name || "Welcome").slice(0, 60),
            subtitle: String(screen.subtitle || "").slice(0, 140),
            primaryAction: String(screen.primaryAction || "Get started").slice(0, 32),
            secondaryAction: String(screen.secondaryAction || "").slice(0, 32),
            items: Array.isArray(screen.items)
                ? screen.items.slice(0, 5).map((item) => String(item).slice(0, 80))
                : [],
        }));

    if (screens.length === 0) {
        throw new Error("The generated app does not contain any screens.");
    }

    return {
        appName: String(app.appName || "Your App").slice(0, 40),
        description: String(app.description || "").slice(0, 180),
        screens,
    };
}

module.exports = async function handler(req, res) {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return sendError(res, 405, "Use POST to generate an app.");
    };

    if (!process.env.OPENAI_API_KEY) {
        return sendError(res, 503, "App generation is not configured. Add OPENAI_API_KEY to the deployment environment.");
    }

    const prompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
    if (!prompt) {
        return sendError(res, 400, "Describe the mobile app you want to build.");
    }
    if (prompt.length > MAX_PROMPT_LENGTH) {
        return sendError(res, 400, `Keep your description under ${MAX_PROMPT_LENGTH} characters.`);
    }

    let response;
    try {
        response = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: "gpt-4o-mini",
                response_format: { type: "json_object" },
                messages: [
                    {
                        role: "system",
                        content: "Design a mobile app prototype from the user's description. Return JSON only with this shape: {\"appName\":\"string\",\"description\":\"string\",\"screens\":[{\"name\":\"short navigation label\",\"title\":\"screen heading\",\"subtitle\":\"supporting copy\",\"primaryAction\":\"button label\",\"secondaryAction\":\"optional button label\",\"items\":[\"short content item\"]}]}. Provide 3 to 5 useful screens. Make the content specific to the requested app. Do not return code, markdown, or instructions.",
                    },
                    { role: "user", content: prompt },
                ],
            }),
            signal: AbortSignal.timeout(45000),
        });
    } catch (error) {
        console.error("OpenAI app generation request failed:", error);
        return sendError(res, 502, "Could not reach the app generation service. Try again in a moment.");
    }

    if (!response.ok) {
        const detail = await response.text();
        console.error("OpenAI app generation returned an error:", response.status, detail);
        return sendError(res, 502, "The app generation service could not complete this request. Check the API configuration and try again.");
    }

    try {
        const result = await response.json();
        const content = result.choices?.[0]?.message?.content;
        if (typeof content !== "string") {
            throw new Error("The AI service returned an empty response.");
        }
        return res.status(200).json(normalizeApp(JSON.parse(content)));
    } catch (error) {
        console.error("Could not parse generated app response:", error);
        return sendError(res, 502, "The app generation service returned an invalid response. Please try again.");
    }
}
