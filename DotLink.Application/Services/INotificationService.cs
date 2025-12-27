using System;
using System.Threading.Tasks;

namespace DotLink.Application.Services
{
    public interface INotificationService
    {
        Task SendNotificationAsync(string userId, string message, string type);
    }
}
