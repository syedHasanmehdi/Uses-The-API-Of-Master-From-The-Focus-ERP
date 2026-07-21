export const getBaseUrl = () => {
    if (import.meta.env.MODE === "production") {
        const { protocol, host } = window.location;
        return `${protocol}//${host}/focus8API`;
    }
    return "/focus8API"; // Dev mode (use proxy)
};
