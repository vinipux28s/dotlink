using System;

namespace DotLink.Application.Exceptions
{
    public class DotLinkForbiddenException : Exception
    {
        public DotLinkForbiddenException(string message) : base(message)
        {
        }

        public DotLinkForbiddenException(string message, Exception innerException) : base(message, innerException)
        {
        }
    }
}
