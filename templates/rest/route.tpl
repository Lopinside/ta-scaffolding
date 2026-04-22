import { {{name}}Controller } from './{{lowerName}}.controller';

export const {{lowerName}}Route = (app) => {
    const controller = new {{name}}Controller();

    app.get('/{{lowerName}}', controller.getAll);
};