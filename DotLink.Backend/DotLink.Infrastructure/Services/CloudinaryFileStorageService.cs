using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using DotLink.Application.Services;

namespace DotLink.Infrastructure.Services
{
    public class CloudinaryFileStorageService : IFileStorageService
    {
        private readonly Cloudinary _cloudinary;

        public CloudinaryFileStorageService(string cloudName, string apiKey, string apiSecret)
        {
            var account = new Account(cloudName, apiKey, apiSecret);
            _cloudinary = new Cloudinary(account);
            _cloudinary.Api.Secure = true;
        }

        public async Task<string> UploadFileAsync(
            Stream fileStream,
            string fileName,
            string contentType,
            string containerName)
        {
            var uploadParams = new ImageUploadParams
            {
                File = new FileDescription(fileName, fileStream),
                Folder = containerName,
                UseFilename = false,
                UniqueFilename = true,
                Overwrite = false
            };

            // For videos, use different upload params
            if (contentType.StartsWith("video/"))
            {
                var videoParams = new VideoUploadParams
                {
                    File = new FileDescription(fileName, fileStream),
                    Folder = containerName,
                    UseFilename = false,
                    UniqueFilename = true,
                    Overwrite = false
                };
                var videoResult = await _cloudinary.UploadAsync(videoParams);
                if (videoResult.Error != null)
                {
                    throw new Exception($"Cloudinary upload failed: {videoResult.Error.Message}");
                }
                return videoResult.SecureUrl.ToString();
            }

            var result = await _cloudinary.UploadAsync(uploadParams);
            
            if (result.Error != null)
            {
                throw new Exception($"Cloudinary upload failed: {result.Error.Message}");
            }

            return result.SecureUrl.ToString();
        }

        public async Task DeleteFileAsync(string fileUrl)
        {
            if (string.IsNullOrWhiteSpace(fileUrl)) return;

            // Extract public ID from URL
            var publicId = ExtractPublicIdFromUrl(fileUrl);
            if (string.IsNullOrEmpty(publicId)) return;

            var deleteParams = new DeletionParams(publicId);
            await _cloudinary.DestroyAsync(deleteParams);
        }

        public Task<Stream> GetFileStreamAsync(string fileKey)
        {
            // For Cloudinary, files are served via URL, not stream
            // This method would typically not be used with Cloudinary
            // But we can implement it by downloading from URL
            throw new NotSupportedException("Cloudinary files are served via URL. Use the URL directly instead.");
        }

        private string? ExtractPublicIdFromUrl(string url)
        {
            try
            {
                var uri = new Uri(url);
                var path = uri.AbsolutePath;
                
                // Remove /image/upload/ or /video/upload/ and version
                var uploadIndex = path.IndexOf("/upload/");
                if (uploadIndex == -1) return null;
                
                var afterUpload = path.Substring(uploadIndex + "/upload/".Length);
                
                // Remove version if present (v1234567890/)
                if (afterUpload.StartsWith("v"))
                {
                    var slashIndex = afterUpload.IndexOf('/');
                    if (slashIndex > 0)
                    {
                        afterUpload = afterUpload.Substring(slashIndex + 1);
                    }
                }
                
                // Remove file extension
                var lastDotIndex = afterUpload.LastIndexOf('.');
                if (lastDotIndex > 0)
                {
                    afterUpload = afterUpload.Substring(0, lastDotIndex);
                }
                
                return afterUpload;
            }
            catch
            {
                return null;
            }
        }
    }
}
