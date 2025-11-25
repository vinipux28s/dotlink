using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using DotLink.Application.Repositories;
using DotLink.Application.Exceptions;

namespace DotLink.Application.Features.Admin.BanUser
{
    internal class BanUserCommandHandler : IRequestHandler<BanUserCommand, Unit>
    {
        private readonly IUserRepository _userRepository;
        public BanUserCommandHandler(IUserRepository userRepository) {
            _userRepository = userRepository;
        }

        public async Task<Unit> Handle(BanUserCommand request, CancellationToken cancellationToken)
        {
            var user = await _userRepository.GetByIdAsync(request.UserId);

            if (user == null)
            {
                throw new DotLinkNotFoundException("User", request.UserId);
            }

            user.Ban(request.Reason);

            await _userRepository.UpdateAsync(user);

            return Unit.Value;
        }
    }
}
