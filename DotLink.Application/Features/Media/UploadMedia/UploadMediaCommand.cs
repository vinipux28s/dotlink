using MediatR;
using System.IO;

namespace DotLink.Application.Features.Media.UploadMedia
{
    public class UploadMediaCommand : IRequest<string>
    {
        public Stream FileStream { get; set; }
        public string FileName { get; set; }
        public string ContentType { get; set; }

        public UploadMediaCommand(Stream fileStream, string fileName, string contentType)
        {
            FileStream = fileStream;
            FileName = fileName;
            ContentType = contentType;
        }
    }
}
