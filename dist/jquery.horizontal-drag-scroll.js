/*!
 * jQuery Horizontal Drag Scroll Plugin
 * Compatible with jQuery 3.7+
 * GitHub: https://github.com/unkray/HorizontalDragScroll
 */

(function($, window, document, undefined) {
    'use strict';

    var defaults = {
        breakpoint: 1300,
        dragCursor: 'grabbing',
        grabCursor: 'grab',
        preventTextSelection: true,
        enableTouch: true,
        scrollOnDrag: true,
        axis: 'x',
        centerActiveOnEnable: false,
        activeSelector: '.active',
        centerOnResize: false,
        smoothScroll: false,
        scrollSpeed: 1
    };

    function HorizontalDragScroll(element, options) {
        this.$el = $(element);
        this.options = $.extend({}, defaults, options);
        this.isDragging = false;
        this.startX = 0;
        this.startY = 0;
        this.startScrollLeft = 0;
        this.startScrollTop = 0;
        this.animationFrameId = null;
        this._init();
    }

    HorizontalDragScroll.prototype = {
        _init: function() {
            this._bindResize();
            this._toggleMode();
        },

        _bindResize: function() {
            var self = this;
            $(window).on('resize.horizDragScroll.' + this._uid(), function() {
                self._toggleMode();
            });
        },

        _toggleMode: function() {
            var windowWidth = $(window).width();
            var wasEnabled = this._isEnabled;
            if (windowWidth < this.options.breakpoint) {
                this._enable();
                if (this.options.centerOnResize && wasEnabled) {
                    this.centerActive();
                }
            } else {
                this._disable();
            }
        },

        _enable: function() {
            if (this._isEnabled) return;
            this._isEnabled = true;

            this.$el.addClass('hs-scrollable').css({
                overflowX: this.options.axis === 'x' || this.options.axis === 'xy' ? 'auto' : '',
                overflowY: this.options.axis === 'y' || this.options.axis === 'xy' ? 'auto' : '',
                cursor: this.options.grabCursor,
                userSelect: this.options.preventTextSelection ? 'none' : ''
            });

            this._bindDragEvents();

            if (this.options.centerActiveOnEnable) {
                this.centerActive();
            }
        },

        _disable: function() {
            if (!this._isEnabled) return;
            this._isEnabled = false;
            this.$el.removeClass('hs-scrollable dragging').css({
                overflowX: '',
                overflowY: '',
                cursor: '',
                userSelect: ''
            });
            this._unbindDragEvents();
            if (this.animationFrameId) {
                cancelAnimationFrame(this.animationFrameId);
                this.animationFrameId = null;
            }
        },

        _bindDragEvents: function() {
            var self = this;
            var eventStart = this.options.enableTouch ? 'mousedown touchstart' : 'mousedown';
            var eventMove   = this.options.enableTouch ? 'mousemove touchmove'   : 'mousemove';
            var eventEnd    = this.options.enableTouch ? 'mouseup touchend'      : 'mouseup';

            this.$el.on(eventStart + '.dragScroll', function(e) {
                self._onDragStart(e);
            });

            $(document).on(eventMove + '.dragScroll', function(e) {
                self._onDragMove(e);
            }).on(eventEnd + '.dragScroll', function(e) {
                self._onDragEnd(e);
            });
        },

        _unbindDragEvents: function() {
            this.$el.off('.dragScroll');
            $(document).off('.dragScroll');
        },

        _onDragStart: function(e) {
            if (e.type === 'mousedown' && e.button !== 0) return;
            e.preventDefault();
            this.isDragging = true;
            var point = this._getEventPoint(e);
            this.startX = point.x;
            this.startY = point.y;
            this.startScrollLeft = this.$el.scrollLeft();
            this.startScrollTop = this.$el.scrollTop();
            this.$el.addClass('dragging').css('cursor', this.options.dragCursor);
        },

        _onDragMove: function(e) {
            if (!this.isDragging) return;
            e.preventDefault();

            var self = this;
            var point = this._getEventPoint(e);
            var dx = (point.x - this.startX) * this.options.scrollSpeed;
            var dy = (point.y - this.startY) * this.options.scrollSpeed;

            if (this.options.smoothScroll) {
                if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
                this.animationFrameId = requestAnimationFrame(function() {
                    self._performScroll(dx, dy);
                    self.animationFrameId = null;
                });
            } else {
                this._performScroll(dx, dy);
            }
        },

        _performScroll: function(dx, dy) {
            if (this.options.axis === 'x') {
                this.$el.scrollLeft(this.startScrollLeft - dx);
            } else if (this.options.axis === 'y') {
                this.$el.scrollTop(this.startScrollTop - dy);
            } else if (this.options.axis === 'xy') {
                this.$el.scrollLeft(this.startScrollLeft - dx);
                this.$el.scrollTop(this.startScrollTop - dy);
            }
        },

        _onDragEnd: function(e) {
            if (!this.isDragging) return;
            this.isDragging = false;
            this.$el.removeClass('dragging').css('cursor', this.options.grabCursor);
            if (this.animationFrameId) {
                cancelAnimationFrame(this.animationFrameId);
                this.animationFrameId = null;
            }
        },

        _getEventPoint: function(e) {
            if (e.type === 'touchstart' || e.type === 'touchmove') {
                var touch = e.originalEvent.touches[0] || e.originalEvent.changedTouches[0];
                return { x: touch.pageX, y: touch.pageY };
            }
            return { x: e.pageX, y: e.pageY };
        },

        _uid: function() {
            if (!this._uniqueId) {
                this._uniqueId = Math.random().toString(36).substring(2, 10);
            }
            return this._uniqueId;
        },

        centerActive: function() {
            if (!this._isEnabled) return;
            var $active = this.$el.find(this.options.activeSelector);
            if (!$active.length) return;

            var container = this.$el[0];
            var activeEl = $active[0];
            var containerRect = container.getBoundingClientRect();
            var activeRect = activeEl.getBoundingClientRect();

            if (this.options.axis === 'x') {
                var scrollNeededX = activeRect.left - containerRect.left + (activeRect.width / 2) - (container.clientWidth / 2);
                this.$el.scrollLeft(this.$el.scrollLeft() + scrollNeededX);
            } else if (this.options.axis === 'y') {
                var scrollNeededY = activeRect.top - containerRect.top + (activeRect.height / 2) - (container.clientHeight / 2);
                this.$el.scrollTop(this.$el.scrollTop() + scrollNeededY);
            } else if (this.options.axis === 'xy') {
                var scrollNeededX = activeRect.left - containerRect.left + (activeRect.width / 2) - (container.clientWidth / 2);
                var scrollNeededY = activeRect.top - containerRect.top + (activeRect.height / 2) - (container.clientHeight / 2);
                this.$el.scrollLeft(this.$el.scrollLeft() + scrollNeededX);
                this.$el.scrollTop(this.$el.scrollTop() + scrollNeededY);
            }
        },

        destroy: function() {
            this._disable();
            $(window).off('resize.horizDragScroll.' + this._uid());
            this.$el.removeData('horizontalDragScroll');
        },

        refresh: function() {
            this._toggleMode();
        },

        updateOptions: function(newOptions) {
            this.options = $.extend({}, this.options, newOptions);
            this.refresh();
        }
    };

    $.fn.horizontalDragScroll = function(options) {
        return this.each(function() {
            var $this = $(this);
            var instance = $this.data('horizontalDragScroll');
            if (!instance) {
                instance = new HorizontalDragScroll(this, options);
                $this.data('horizontalDragScroll', instance);
            } else if (typeof options === 'string') {
                if (instance[options]) {
                    instance[options].apply(instance, Array.prototype.slice.call(arguments, 1));
                }
            }
        });
    };

    var style = document.createElement('style');
    style.textContent = '.hs-scrollable.dragging{ cursor: grabbing; user-select: none; }';
    document.head.appendChild(style);

})(jQuery, window, document);