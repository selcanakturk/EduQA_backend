const rateLimit = require("express-rate-limit");

/**
 * Global Rate Limiter - Tüm API istekleri için genel limit
 * 15 dakikada 100 istek
 */
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 dakika
    max: 100, // Her IP için maksimum 100 istek
    message: {
        success: false,
        message: "Çok fazla istek gönderdiniz. Lütfen bir süre sonra tekrar deneyin."
    },
    standardHeaders: true, // Rate limit bilgilerini `RateLimit-*` header'larında döndür
    legacyHeaders: false, // `X-RateLimit-*` header'larını devre dışı bırak
    skip: (req) => {
        // Health check endpoint'lerini atla
        return req.path === "/health" || req.path === "/api/health";
    }
});

/**
 * Auth Rate Limiter - Login/Register için brute force koruması
 * 15 dakikada 5 istek
 */
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 dakika
    max: 5, // Her IP için maksimum 5 istek
    message: {
        success: false,
        message: "Çok fazla giriş denemesi yaptınız. Lütfen 15 dakika sonra tekrar deneyin."
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: false, // Başarılı istekleri de say
});

/**
 * Question Creation Rate Limiter - Spam koruması
 * 1 saatte 10 soru
 */
const questionCreationLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 saat
    max: 10, // Her IP için maksimum 10 soru
    message: {
        success: false,
        message: "Çok fazla soru gönderdiniz. Lütfen 1 saat sonra tekrar deneyin."
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true, // Sadece başarılı istekleri say
});

/**
 * Answer Creation Rate Limiter - Spam koruması
 * 1 saatte 20 cevap
 */
const answerCreationLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 saat
    max: 20, // Her IP için maksimum 20 cevap
    message: {
        success: false,
        message: "Çok fazla cevap gönderdiniz. Lütfen 1 saat sonra tekrar deneyin."
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
});

/**
 * File Upload Rate Limiter - Dosya yükleme spam koruması
 * 1 saatte 30 dosya yükleme
 */
const fileUploadLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 saat
    max: 30, // Her IP için maksimum 30 dosya yükleme
    message: {
        success: false,
        message: "Çok fazla dosya yüklediniz. Lütfen 1 saat sonra tekrar deneyin."
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
});

/**
 * Like/Unlike Rate Limiter - Beğeni spam koruması
 * 1 dakikada 30 beğeni
 */
const likeLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 dakika
    max: 30, // Her IP için maksimum 30 beğeni
    message: {
        success: false,
        message: "Çok fazla beğeni işlemi yaptınız. Lütfen bir dakika sonra tekrar deneyin."
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
});

/**
 * Search Rate Limiter - Arama spam koruması
 * 1 dakikada 20 arama
 */
const searchLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 dakika
    max: 20, // Her IP için maksimum 20 arama
    message: {
        success: false,
        message: "Çok fazla arama yaptınız. Lütfen bir dakika sonra tekrar deneyin."
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true,
});

module.exports = {
    globalLimiter,
    authLimiter,
    questionCreationLimiter,
    answerCreationLimiter,
    fileUploadLimiter,
    likeLimiter,
    searchLimiter
};

