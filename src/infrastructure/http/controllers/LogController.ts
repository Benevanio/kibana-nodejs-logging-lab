import { Request, Response } from 'express';
import { CreateLogUseCase } from '../../../application/usecases/CreateLogUseCase';
import { DeleteLogUseCase } from '../../../application/usecases/DeleteLogUseCase';
import { GetLogByIdUseCase } from '../../../application/usecases/GetLogByIdUseCase';
import { SearchLogsUseCase } from '../../../application/usecases/SearchLogsUseCase';
import { ValidationError } from '../../../domain/errors/ValidationError';

export class LogController {
  constructor(
    private readonly createLogUseCase: CreateLogUseCase,
    private readonly getLogByIdUseCase: GetLogByIdUseCase,
    private readonly searchLogsUseCase: SearchLogsUseCase,
    private readonly deleteLogUseCase: DeleteLogUseCase,
  ) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const created = await this.createLogUseCase.execute(req.body);
    res.status(201).json(created.toPrimitives());
  };

  findById = async (req: Request, res: Response): Promise<void> => {
    const document = await this.getLogByIdUseCase.execute(this.getRequiredIdParam(req));
    res.status(200).json(document.toPrimitives());
  };

  search = async (req: Request, res: Response): Promise<void> => {
    const page = req.query.page ? Number(req.query.page) : undefined;
    const size = req.query.size ? Number(req.query.size) : undefined;

    const result = await this.searchLogsUseCase.execute({
      application: this.toOptionalString(req.query.application),
      service: this.toOptionalString(req.query.service),
      level: this.toOptionalString(req.query.level),
      from: this.toOptionalString(req.query.from),
      to: this.toOptionalString(req.query.to),
      text: this.toOptionalString(req.query.text),
      page,
      size,
    });

    res.status(200).json({
      page: result.page,
      size: result.size,
      total: result.total,
      items: result.items.map((item) => item.toPrimitives()),
    });
  };

  delete = async (req: Request, res: Response): Promise<void> => {
    await this.deleteLogUseCase.execute(this.getRequiredIdParam(req));
    res.status(204).send();
  };

  private getRequiredIdParam(req: Request): string {
    const rawId = req.params.id;
    const normalized = Array.isArray(rawId) ? rawId[0] : rawId;
    const id = this.toOptionalString(normalized);

    if (!id) {
      throw new ValidationError('id is required');
    }

    return id;
  }

  private toOptionalString(value: unknown): string | undefined {
    if (typeof value !== 'string') {
      return undefined;
    }

    return value.trim() === '' ? undefined : value;
  }
}
