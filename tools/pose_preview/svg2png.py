# rasterise an SVG with the system librsvg + cairo through ctypes (no install)
import ctypes, sys
rsvg = ctypes.CDLL('librsvg-2.so.2'); cairo = ctypes.CDLL('libcairo.so.2'); gobj = ctypes.CDLL('libgobject-2.0.so.0')
rsvg.rsvg_handle_new_from_data.restype = ctypes.c_void_p; rsvg.rsvg_handle_new_from_data.argtypes = [ctypes.c_char_p, ctypes.c_size_t, ctypes.c_void_p]
cairo.cairo_image_surface_create.restype = ctypes.c_void_p; cairo.cairo_create.restype = ctypes.c_void_p; cairo.cairo_create.argtypes = [ctypes.c_void_p]
cairo.cairo_scale.argtypes = [ctypes.c_void_p, ctypes.c_double, ctypes.c_double]
rsvg.rsvg_handle_render_cairo.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
cairo.cairo_surface_write_to_png.argtypes = [ctypes.c_void_p, ctypes.c_char_p]
cairo.cairo_destroy.argtypes = [ctypes.c_void_p]; cairo.cairo_surface_destroy.argtypes = [ctypes.c_void_p]; gobj.g_object_unref.argtypes = [ctypes.c_void_p]
def render(svg_path, png_path, w, h, s):
    d = open(svg_path, 'rb').read(); err = ctypes.c_void_p()
    hd = rsvg.rsvg_handle_new_from_data(d, len(d), ctypes.byref(err))
    if not hd: raise SystemExit('rsvg parse failed ' + svg_path)
    sf = cairo.cairo_image_surface_create(0, int(w * s), int(h * s)); cr = cairo.cairo_create(sf); cairo.cairo_scale(cr, s, s)
    rsvg.rsvg_handle_render_cairo(hd, cr); cairo.cairo_surface_write_to_png(sf, png_path.encode())
    cairo.cairo_destroy(cr); cairo.cairo_surface_destroy(sf); gobj.g_object_unref(hd)
if __name__ == '__main__':
    render(sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]))
