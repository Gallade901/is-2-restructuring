import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HeaderApp from "./HeaderApp";
import '../css/ImportPersons.css';

const ImportPersons = () => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [importResult, setImportResult] = useState('');
    const [isImporting, setIsImporting] = useState(false);
    const navigate = useNavigate();
    const login = localStorage.getItem('login');

    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (file && file.type === 'application/json') {
            setSelectedFile(file);
            setImportResult('');
        } else {
            setImportResult('Пожалуйста, выберите JSON файл');
        }
    };

    const validateJsonStructure = (jsonData) => {
        if (!Array.isArray(jsonData)) {
            throw new Error('JSON должен содержать массив объектов');
        }

        jsonData.forEach((person, index) => {
            // Проверка обязательных полей
            const requiredFields = ['name', 'coordinateX', 'coordinateY', 'locationY', 'hairColor', 'height', 'birthday'];
            requiredFields.forEach(field => {
                if (person[field] === undefined || person[field] === null) {
                    throw new Error(`Объект ${index + 1}: поле '${field}' обязательно`);
                }
            });

            // Проверка типов данных
            if (typeof person.name !== 'string' || person.name.trim() === '') {
                throw new Error(`Объект ${index + 1}: имя должно быть непустой строкой`);
            }

            if (typeof person.coordinateX !== 'number') {
                throw new Error(`Объект ${index + 1}: coordinateX должно быть числом`);
            }

            if (typeof person.coordinateY !== 'number' || person.coordinateY <= -792) {
                throw new Error(`Объект ${index + 1}: coordinateY должно быть числом больше -792`);
            }

            if (typeof person.locationY !== 'number') {
                throw new Error(`Объект ${index + 1}: locationY должно быть числом`);
            }

            if (typeof person.height !== 'number' || person.height <= 0) {
                throw new Error(`Объект ${index + 1}: рост должен быть числом больше 0`);
            }

            if (person.weight !== undefined && person.weight !== null &&
                (typeof person.weight !== 'number' || person.weight <= 0)) {
                throw new Error(`Объект ${index + 1}: вес должен быть числом больше 0 или null`);
            }
        });
    };

    const handleImport = async () => {
        if (!selectedFile) {
            setImportResult('Пожалуйста, выберите файл для импорта');
            return;
        }

        setIsImporting(true);
        setImportResult('');

        try {
            const fileContent = await readFileContent(selectedFile);
            const jsonData = JSON.parse(fileContent);

            // Валидация структуры JSON
            validateJsonStructure(jsonData);

            // Отправка на сервер
            const response = await fetch(`${process.env.REACT_APP_BASE_URL}/person/import?login=${login}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(jsonData),
            });

            if (response.ok) {
                const result = await response.text();
                setImportResult(`✅ ${result}`);
                // Перенаправление к списку persons через 2 секунды
                setTimeout(() => {
                    navigate('/persons');
                }, 2000);
            } else {
                const errorText = await response.text();
                setImportResult(`❌ Ошибка: неверный формат данных`);
            }
        } catch (error) {
            setImportResult(`❌ Ошибка: ${error.message}`);
        } finally {
            setIsImporting(false);
        }
    };

    const readFileContent = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (event) => resolve(event.target.result);
            reader.onerror = (error) => reject(error);
            reader.readAsText(file);
        });
    };

    return (
        <div className="import-persons-container">
            <HeaderApp />
            <div className="import-persons-content">
                <h1>Импорт персонажей</h1>

                <div className="import-info">
                    <h3>Формат файла:</h3>
                    <ul>
                        <li>Файл должен быть в формате JSON</li>
                        <li>Должен содержать массив объектов</li>
                    </ul>
                </div>

                <div className="import-controls">
                    <div className="file-input-container">
                        <input
                            type="file"
                            accept=".json"
                            onChange={handleFileSelect}
                            className="file-input"
                            id="file-input"
                        />
                        <label htmlFor="file-input" className="file-input-label">
                            {selectedFile ? selectedFile.name : 'Выберите JSON файл'}
                        </label>
                    </div>

                    <button
                        onClick={handleImport}
                        disabled={!selectedFile || isImporting}
                        className="import-button"
                    >
                        {isImporting ? 'Импорт...' : '📤 Импортировать'}
                    </button>
                </div>

                {importResult && (
                    <div className={`import-result ${importResult.includes('✅') ? 'success' : 'error'}`}>
                        {importResult}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImportPersons;