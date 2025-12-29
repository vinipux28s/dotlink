using System.Net.Http;
using System.Text;
using System.Text.Json;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace DotLink.Infrastructure.Services
{
    public interface IAIService
    {
        Task<AIAnalysisResult> AnalyzePostAsync(string title, string content);
    }

    public class AIAnalysisResult
    {
        public List<string> SuggestedTags { get; set; } = new();
        public string? Summary { get; set; }
        public string? ToneAnalysis { get; set; }
        public double? SentimentScore { get; set; }
        public List<string> ContentSuggestions { get; set; } = new();
    }

    public class GroqAIService : IAIService
    {
        private readonly HttpClient _httpClient;
        private readonly string? _apiKey;
        private readonly ILogger<GroqAIService> _logger;

        public GroqAIService(IConfiguration configuration, ILogger<GroqAIService> logger)
        {
            _httpClient = new HttpClient
            {
                BaseAddress = new Uri("https://api.groq.com/openai/v1/")
            };
            _apiKey = configuration["Groq:ApiKey"];
            _logger = logger;

            if (!string.IsNullOrEmpty(_apiKey))
            {
                _httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {_apiKey}");
            }
        }

        public async Task<AIAnalysisResult> AnalyzePostAsync(string title, string content)
        {
            var result = new AIAnalysisResult();

            // If no API key configured, use simple keyword extraction
            if (string.IsNullOrEmpty(_apiKey))
            {
                _logger.LogWarning("Groq API key not configured, using fallback tag extraction");
                return GetFallbackAnalysis(title, content);
            }

            try
            {
                var prompt = $@"Analyze this social media post and provide:
1. 3-5 relevant hashtags/tags (single words, no # symbol)
2. A brief summary (1-2 sentences)
3. Tone analysis (e.g., informative, casual, professional, humorous)
4. Sentiment score from -1 (negative) to 1 (positive)
5. 1-2 suggestions to improve the post

Title: {title}
Content: {content}

Respond in JSON format with these fields: tags (array of strings), summary (string), tone (string), sentiment (number), suggestions (array of strings)";

                var requestBody = new
                {
                    model = "llama-3.3-70b-versatile",
                    messages = new[]
                    {
                        new { role = "system", content = "You are a helpful assistant that analyzes social media posts and provides tags, summaries, and suggestions. Always respond in valid JSON format like: {\"tags\": [\"tag1\"], \"summary\": \"text\", \"tone\": \"informative\", \"sentiment\": 0.5, \"suggestions\": [\"suggestion1\"]}" },
                        new { role = "user", content = prompt }
                    },
                    temperature = 0.7,
                    max_tokens = 500
                };

                var jsonContent = new StringContent(
                    JsonSerializer.Serialize(requestBody),
                    Encoding.UTF8,
                    "application/json"
                );

                var response = await _httpClient.PostAsync("chat/completions", jsonContent);
                
                if (response.IsSuccessStatusCode)
                {
                    var responseJson = await response.Content.ReadAsStringAsync();
                    using var doc = JsonDocument.Parse(responseJson);
                    
                    var messageContent = doc.RootElement
                        .GetProperty("choices")[0]
                        .GetProperty("message")
                        .GetProperty("content")
                        .GetString();

                    if (!string.IsNullOrEmpty(messageContent))
                    {
                        // Extract JSON from response (may be wrapped in markdown code block)
                        var jsonStart = messageContent.IndexOf('{');
                        var jsonEnd = messageContent.LastIndexOf('}');
                        if (jsonStart >= 0 && jsonEnd > jsonStart)
                        {
                            var jsonStr = messageContent.Substring(jsonStart, jsonEnd - jsonStart + 1);
                            using var aiDoc = JsonDocument.Parse(jsonStr);
                            
                            if (aiDoc.RootElement.TryGetProperty("tags", out var tagsElement))
                            {
                                result.SuggestedTags = tagsElement.EnumerateArray()
                                    .Select(t => t.GetString() ?? "")
                                    .Where(t => !string.IsNullOrEmpty(t))
                                    .ToList();
                            }
                            
                            if (aiDoc.RootElement.TryGetProperty("summary", out var summaryElement))
                            {
                                result.Summary = summaryElement.GetString();
                            }
                            
                            if (aiDoc.RootElement.TryGetProperty("tone", out var toneElement))
                            {
                                result.ToneAnalysis = toneElement.GetString();
                            }
                            
                            if (aiDoc.RootElement.TryGetProperty("sentiment", out var sentimentElement))
                            {
                                result.SentimentScore = sentimentElement.GetDouble();
                            }
                            
                            if (aiDoc.RootElement.TryGetProperty("suggestions", out var suggestionsElement))
                            {
                                result.ContentSuggestions = suggestionsElement.EnumerateArray()
                                    .Select(s => s.GetString() ?? "")
                                    .Where(s => !string.IsNullOrEmpty(s))
                                    .ToList();
                            }
                        }
                    }
                }
                else
                {
                    _logger.LogWarning("Groq API returned {StatusCode}, using fallback", response.StatusCode);
                    return GetFallbackAnalysis(title, content);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error calling Groq API, using fallback");
                return GetFallbackAnalysis(title, content);
            }

            return result;
        }

        private AIAnalysisResult GetFallbackAnalysis(string title, string content)
        {
            // Simple keyword extraction as fallback
            var combinedText = $"{title} {content}".ToLower();
            var commonWords = new HashSet<string> { "the", "a", "an", "is", "are", "was", "were", "be", "been", "being", "have", "has", "had", "do", "does", "did", "will", "would", "could", "should", "may", "might", "must", "shall", "can", "need", "dare", "ought", "used", "to", "of", "in", "for", "on", "with", "at", "by", "from", "as", "into", "through", "during", "before", "after", "above", "below", "between", "under", "again", "further", "then", "once", "here", "there", "when", "where", "why", "how", "all", "each", "few", "more", "most", "other", "some", "such", "no", "nor", "not", "only", "own", "same", "so", "than", "too", "very", "just", "and", "but", "if", "or", "because", "until", "while", "although", "though", "i", "me", "my", "myself", "we", "our", "ours", "ourselves", "you", "your", "yours", "yourself", "yourselves", "he", "him", "his", "himself", "she", "her", "hers", "herself", "it", "its", "itself", "they", "them", "their", "theirs", "themselves", "what", "which", "who", "whom", "this", "that", "these", "those", "am" };

            var words = combinedText
                .Split(new[] { ' ', '.', ',', '!', '?', ';', ':', '"', '\'', '\n', '\r', '\t', '(', ')', '[', ']', '{', '}' }, StringSplitOptions.RemoveEmptyEntries)
                .Where(w => w.Length > 3 && !commonWords.Contains(w))
                .GroupBy(w => w)
                .OrderByDescending(g => g.Count())
                .Take(5)
                .Select(g => char.ToUpper(g.Key[0]) + g.Key.Substring(1))
                .ToList();

            // Add some tech-related tags if relevant keywords found
            var techKeywords = new Dictionary<string, string>
            {
                { "code", "Programming" },
                { "programming", "Programming" },
                { "javascript", "JavaScript" },
                { "python", "Python" },
                { "react", "React" },
                { "ai", "AI" },
                { "machine", "MachineLearning" },
                { "learning", "MachineLearning" },
                { "design", "Design" },
                { "web", "WebDev" },
                { "data", "DataScience" },
                { "cloud", "Cloud" },
                { "api", "API" },
                { "database", "Database" }
            };

            foreach (var kv in techKeywords)
            {
                if (combinedText.Contains(kv.Key) && !words.Contains(kv.Value))
                {
                    words.Add(kv.Value);
                }
            }

            return new AIAnalysisResult
            {
                SuggestedTags = words.Take(5).ToList(),
                Summary = title.Length > 100 ? title.Substring(0, 100) + "..." : title,
                ToneAnalysis = "Informative",
                SentimentScore = 0.5,
                ContentSuggestions = new List<string> { "Consider adding more details", "Add relevant hashtags for better reach" }
            };
        }
    }
}
