using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Xml.Linq;
using Microsoft.EntityFrameworkCore;
using DotLink.Domain.Entities;

namespace DotLink.Infrastructure.Data
{
    public class DotLinkDbContext : DbContext
    {
        public DotLinkDbContext(DbContextOptions<DotLinkDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Post> Posts { get; set; }
        public DbSet<Comment> Comments { get; set; }
        public DbSet<PostVote> PostVotes { get; set; }
        public DbSet<UserFollow> UserFollows { get; set; }
        public DbSet<Role> Roles { get; set; }
        public DbSet<UserRole> UserRoles { get; set; }
        public DbSet<Conversation> Conversations { get; set; }
        public DbSet<Message> Messages { get; set; }
        public DbSet<Community> Communities { get; set; }
        public DbSet<CommunityMember> CommunityMembers { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<User>(entity =>
            {
                entity.HasMany(u => u.Posts)
                      .WithOne(p => p.Owner)
                      .HasForeignKey(p => p.OwnerId)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasMany(u => u.Comments)
                      .WithOne(c => c.Owner)
                      .HasForeignKey(c => c.OwnerId)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasMany(u => u.Votes)
                      .WithOne(v => v.User)
                      .HasForeignKey(v => v.UserId)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasIndex(u => u.Email).IsUnique();
                entity.Property(u => u.Username).HasMaxLength(50).IsRequired();

                entity.HasMany(u => u.Followers)
                      .WithOne(f => f.Followee)
                      .HasForeignKey(f => f.FolloweeId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasMany(u => u.Following)
                      .WithOne(f => f.Follower)
                      .HasForeignKey(f => f.FollowerId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<Post>(entity =>
            {
                entity.HasMany(p => p.PostVotes)
                      .WithOne(v => v.Post)
                      .HasForeignKey(v => v.PostId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasMany(p => p.Comments)
                      .WithOne(c => c.Post)
                      .HasForeignKey(c => c.PostId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.Property(p => p.Title).HasMaxLength(250).IsRequired();
            });

            modelBuilder.Entity<Comment>(entity =>
            {
                entity.HasOne(c => c.ParentComment)
                      .WithMany(c => c.Replies)
                      .HasForeignKey(c => c.ParentCommentId)
                      .IsRequired(false)
                      .OnDelete(DeleteBehavior.Restrict);
                                                          
            });

            modelBuilder.Entity<PostVote>(entity =>
            {
                entity.HasKey(v => new { v.PostId, v.UserId });
            });

            modelBuilder.Entity<UserFollow>(entity =>
            {
                entity.HasKey(uf => new { uf.FollowerId, uf.FolloweeId });

                entity.HasOne(uf => uf.Follower)
                      .WithMany(u => u.Following)
                      .HasForeignKey(uf => uf.FollowerId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(uf => uf.Followee)
                      .WithMany(u => u.Followers)
                      .HasForeignKey(uf => uf.FolloweeId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<UserRole>(entity =>
            {
                entity.HasKey(ur => new { ur.UserId, ur.RoleId });

                entity.HasOne(ur => ur.User)
                      .WithMany(u => u.UserRoles)
                      .HasForeignKey(ur => ur.UserId);

                entity.HasOne(ur => ur.Role)
                      .WithMany(r => r.UserRoles)
                      .HasForeignKey(ur => ur.RoleId);
            });

            modelBuilder.Entity<Conversation>(entity =>
            {
                entity.HasKey(c => c.Id);

                entity.HasOne(c => c.User1)
                      .WithMany()
                      .HasForeignKey(c => c.User1Id)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(c => c.User2)
                      .WithMany()
                      .HasForeignKey(c => c.User2Id)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasIndex(c => new { c.User1Id, c.User2Id }).IsUnique();
            });

            modelBuilder.Entity<Message>(entity =>
            {
                entity.HasKey(m => m.Id);

                entity.HasOne(m => m.Conversation)
                      .WithMany(c => c.Messages)
                      .HasForeignKey(m => m.ConversationId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(m => m.Sender)
                      .WithMany()
                      .HasForeignKey(m => m.SenderId)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.Property(m => m.Content).HasMaxLength(2000).IsRequired();
                entity.HasIndex(m => new { m.ConversationId, m.SentAt });
            });

            modelBuilder.Entity<Community>(entity =>
            {
                entity.HasKey(c => c.Id);

                entity.HasOne(c => c.Creator)
                      .WithMany()
                      .HasForeignKey(c => c.CreatorId)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasIndex(c => c.Name).IsUnique();
                entity.Property(c => c.Name).HasMaxLength(50).IsRequired();
                entity.Property(c => c.DisplayName).HasMaxLength(100).IsRequired();
                entity.Property(c => c.Description).HasMaxLength(500);
            });

            modelBuilder.Entity<CommunityMember>(entity =>
            {
                entity.HasKey(cm => new { cm.CommunityId, cm.UserId });

                entity.HasOne(cm => cm.Community)
                      .WithMany(c => c.Members)
                      .HasForeignKey(cm => cm.CommunityId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(cm => cm.User)
                      .WithMany()
                      .HasForeignKey(cm => cm.UserId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            base.OnModelCreating(modelBuilder);
        }
    }
}
