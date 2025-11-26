import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Comment } from '@prisma/client';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByProjectId(projectId: string): Promise<Comment[]> {
    return this.prisma.comment.findMany({
      where: { projectId },
      include: {
        author: true
      },
      orderBy: {
        createdAt: 'asc'
      }
    });
  }

  async create(projectId: string, authorId: string, input: CreateCommentDto): Promise<Comment> {
    return this.prisma.comment.create({
      data: {
        ...input,
        projectId,
        authorId
      },
      include: {
        author: true
      }
    });
  }

  async delete(id: string, userId: string): Promise<Comment> {
    const comment = await this.prisma.comment.findUnique({
      where: { id }
    });

    if (!comment) {
      throw new Error('Comment not found');
    }

    if (comment.authorId !== userId) {
      throw new Error('You can only delete your own comments');
    }

    return this.prisma.comment.delete({
      where: { id }
    });
  }
}