using DotLink.Application.Caching;
using MediatR;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Logging;
using System.Text;
using System.Text.Json;

namespace DotLink.Application.PipelineBehaviors
{
    public class CachingBehavior<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
        where TRequest : ICacheable, IRequest<TResponse>
    {
        private readonly IDistributedCache _cache;
        private readonly ILogger<CachingBehavior<TRequest, TResponse>> _logger;

        public CachingBehavior(IDistributedCache cache, ILogger<CachingBehavior<TRequest, TResponse>> logger)
        {
            _cache = cache;
            _logger = logger;
        }

        public async Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken cancellationToken)
        {
            var cacheKey = request.CacheKey;
            var cachedResponse = await _cache.GetAsync(cacheKey, cancellationToken);

            if (cachedResponse != null)
            {
                _logger.LogInformation($"Fetched from Cache -> '{cacheKey}'.");
                var responseString = Encoding.UTF8.GetString(cachedResponse);
                return JsonSerializer.Deserialize<TResponse>(responseString)!;
            }

            var response = await next();

            var options = new DistributedCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = request.Expiration ?? TimeSpan.FromMinutes(60)
            };

            var serializedResponse = JsonSerializer.Serialize(response);
            await _cache.SetAsync(cacheKey, Encoding.UTF8.GetBytes(serializedResponse), options, cancellationToken);
            _logger.LogInformation($"Added to Cache -> '{cacheKey}'.");

            return response;
        }
    }
}
