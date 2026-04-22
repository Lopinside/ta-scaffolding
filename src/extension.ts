import * as vscode from 'vscode';
import * as fs from 'node:fs';
import * as path from 'node:path';

export function activate(context: vscode.ExtensionContext) {

    const generateCommand = vscode.commands.registerCommand(
        'ta-scaffolding.generate',
        async (uri: vscode.Uri) => {

            const name = await vscode.window.showInputBox({
                prompt: "Masukkan nama module (contoh: admin)"
            });

            if (!name) return;

            const folderPath = uri.fsPath;

            // ======================
            // AUTO CREATE CONFIG
            // ======================
            const configPath = path.join(folderPath, 'scaffold.config.json');

            let config = {
                defaultTemplate: '',
                generateService: true,
                generateRoute: true
            };

            if (!fs.existsSync(configPath)) {
                fs.writeFileSync(
                    configPath,
                    JSON.stringify(config, null, 2)
                );

                vscode.window.showInformationMessage("Config otomatis dibuat!");
            } else {
                const raw = fs.readFileSync(configPath, 'utf-8');
                config = JSON.parse(raw);
            }

            // ======================
            // PILIH TYPE
            // ======================
            let type: string = config.defaultTemplate;

            if (!type) {
                const picked = await vscode.window.showQuickPick(
                    ['REST API', 'MVC'],
                    { placeHolder: 'Pilih jenis scaffold' }
                );

                if (!picked) return;
                type = picked;
            }

            const newFolder = path.join(folderPath, name);

            if (fs.existsSync(newFolder)) {
                vscode.window.showErrorMessage("Folder sudah ada!");
                return;
            }

            fs.mkdirSync(newFolder);

            // ======================
            // HANDLE TEMPLATE (AUTO)
            // ======================
            const scaffoldPath = path.join(folderPath, '.scaffold');

            let useCustom = false;

            if (!fs.existsSync(scaffoldPath)) {
                const choice = await vscode.window.showQuickPick(
                    ['Gunakan template default', 'Buat custom template'],
                    { placeHolder: 'Pilih sumber template' }
                );

                if (!choice) return;

                if (choice === 'Buat custom template') {
                    const defaultPath = path.join(__dirname, '..', 'templates');
                    copyFolder(defaultPath, scaffoldPath);
                    useCustom = true;

                    vscode.window.showInformationMessage("Custom template dibuat!");
                }
            } else {
                useCustom = true;
            }

            // ======================
            // PILIH TEMPLATE PATH
            // ======================
            let templatesPath = '';

            if (useCustom) {
                templatesPath = path.join(
                    scaffoldPath,
                    type === 'REST API' ? 'rest' : 'mvc'
                );
            } else {
                templatesPath = path.join(
                    __dirname,
                    '..',
                    'templates',
                    type === 'REST API' ? 'rest' : 'mvc'
                );
            }

            const replacements = {
                name: capitalize(name),
                lowerName: name.toLowerCase()
            };

            // ======================
            // GENERATE FILE
            // ======================
            generateFile(templatesPath, 'controller.tpl', newFolder, `${name}.controller.ts`, replacements);

            if (config.generateService) {
                generateFile(templatesPath, 'service.tpl', newFolder, `${name}.service.ts`, replacements);
            }

            if (config.generateRoute) {
                generateFile(templatesPath, 'route.tpl', newFolder, `${name}.route.ts`, replacements);
            }

            vscode.window.showInformationMessage(
                `Scaffold "${name}" (${type}) berhasil dibuat!`
            );
        }
    );

    context.subscriptions.push(generateCommand);
}

// ======================
// GENERATE FILE
// ======================
function generateFile(
    templatesPath: string,
    templateName: string,
    targetFolder: string,
    fileName: string,
    replacements: any
) {
    const templatePath = path.join(templatesPath, templateName);

    if (!fs.existsSync(templatePath)) return;

    let content = fs.readFileSync(templatePath, 'utf-8');

    for (const key in replacements) {
        const regex = new RegExp(`{{${key}}}`, 'g');
        content = content.replace(regex, replacements[key]);
    }

    fs.writeFileSync(path.join(targetFolder, fileName), content);
}

// ======================
// COPY FOLDER
// ======================
function copyFolder(src: string, dest: string) {
    if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
    }

    const entries = fs.readdirSync(src, { withFileTypes: true });

    for (const entry of entries) {
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);

        if (entry.isDirectory()) {
            copyFolder(srcPath, destPath);
        } else {
            fs.copyFileSync(srcPath, destPath);
        }
    }
}

// ======================
// UTIL
// ======================
function capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

export function deactivate() {}