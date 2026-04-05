# HorizontalDragScroll
Adds drag-to-scroll horizontal scrolling to the navigation menu at a screen width specified by the "breakpoint".

# jQuery Horizontal Drag Scroll

Плагин для jQuery, добавляющий горизонтальную (или вертикальную) прокрутку с помощью перетаскивания мышью/пальцем, когда ширина окна меньше заданного брейкпоинта.

## Особенности
- Drag-to-scroll (зажать и тянуть)
- Автоматическое включение/отключение по ширине окна
- Центрирование активного элемента
- Поддержка сенсорных устройств
- Настраиваемые опции
- Совместимость с jQuery 3.7+

## Использование
```javascript
$('.navigation').horizontalDragScroll({
    breakpoint: 1300,
    centerActiveOnEnable: true
});
```

### Документация по опциям
Опция	Тип	По умолчанию	Описание
breakpoint	number	1300	Максимальная ширина окна для активации
axis	string	'x'	'x', 'y' или 'xy'
centerActiveOnEnable	bool	false	Центрировать активный элемент при включении
activeSelector	string	'.active'	Селектор активного элемента
smoothScroll	bool	false	Использовать requestAnimationFrame
...	...	...	...

### Методы
``centerActive()`` – центрировать активный элемент

``destroy()`` – уничтожить плагин

``refresh()`` – обновить состояние

``updateOptions(options)`` – обновить опции

## Лицензия
MIT