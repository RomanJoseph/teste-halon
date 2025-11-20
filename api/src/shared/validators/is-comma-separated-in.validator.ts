import { registerDecorator, ValidationOptions, ValidationArguments } from 'class-validator';

export function IsCommaSeparatedIn(values: string[], validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isCommaSeparatedIn',
      target: object.constructor,
      propertyName,
      constraints: [values],
      options: validationOptions,
      validator: {
        validate(value: unknown, args: ValidationArguments) {
          if (value === undefined || value === null || value === '') return true;
          if (typeof value !== 'string') return false;
          const [allowed] = args.constraints as string[][];
          return value.split(',').every((item) => allowed.includes(item.trim()));
        },
        defaultMessage(args: ValidationArguments) {
          const [allowed] = args.constraints as string[][];
          return `${args.property} must be a comma-separated list containing only: ${allowed.join(', ')}`;
        },
      },
    });
  };
}
