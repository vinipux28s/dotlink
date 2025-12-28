namespace DotLink.Application.Services
{
    public interface ITwoFactorService
    {
        /// <summary>
        /// Generates a new secret key for TOTP setup.
        /// </summary>
        string GenerateSecretKey();

        /// <summary>
        /// Generates the provisioning URI for QR code generation.
        /// </summary>
        string GenerateQrCodeUri(string email, string secretKey, string issuer = "DotLink");

        /// <summary>
        /// Validates a TOTP code against the secret key.
        /// </summary>
        bool ValidateCode(string secretKey, string code);

        /// <summary>
        /// Generates the current TOTP code (for testing purposes).
        /// </summary>
        string GenerateCurrentCode(string secretKey);
    }
}
