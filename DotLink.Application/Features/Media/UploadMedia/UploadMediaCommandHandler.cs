using DotLink.Application.Services;
using MediatR;
using System.Threading;
using System.Threading.Tasks;

namespace DotLink.Application.Features.Media.UploadMedia
{
    public class UploadMediaCommandHandler : IRequestHandler<UploadMediaCommand, string>
    {
        private readonly IFileStorageService _fileStorageService;

        public UploadMediaCommandHandler(IFileStorageService fileStorageService)
        {
            _fileStorageService = fileStorageService;
        }

        public async Task<string> Handle(UploadMediaCommand request, CancellationToken cancellationToken)
        {
            // Upload to "uploads" container
            return await _fileStorageService.UploadFileAsync(request.FileStream, request.FileName, request.ContentType, "uploads");
        }
    }
}
