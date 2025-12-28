using System;

namespace DotLink.Application.Caching
{
    public interface ICacheable
    {
        string CacheKey { get; }
        TimeSpan? Expiration { get; }
    }
}
