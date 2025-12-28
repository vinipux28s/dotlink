using FluentValidation;

namespace DotLink.Application.Features.Admin.SuspendUser
{
    public class SuspendUserCommandValidator : AbstractValidator<SuspendUserCommand>
    {
        public SuspendUserCommandValidator()
        {
            RuleFor(x => x.UserId).NotEmpty();
            RuleFor(x => x.Reason).MaximumLength(1000);
        }
    }
}

