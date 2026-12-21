# batch SVG -> raw straight-alpha RGBA (librsvg + cairo via ctypes, no install). stdin lines: "<svg> <out.rgba> <w> <h> <scale>"
import ctypes, sys
rsvg = ctypes.CDLL('librsvg-2.so.2'); cairo = ctypes.CDLL('libcairo.so.2'); gobj = ctypes.CDLL('libgobject-2.0.so.0')
rsvg.rsvg_handle_new_from_data.restype = ctypes.c_void_p; rsvg.rsvg_handle_new_from_data.argtypes = [ctypes.c_char_p, ctypes.c_size_t, ctypes.c_void_p]
cairo.cairo_image_surface_create.restype = ctypes.c_void_p; cairo.cairo_create.restype = ctypes.c_void_p; cairo.cairo_create.argtypes = [ctypes.c_void_p]
cairo.cairo_scale.argtypes = [ctypes.c_void_p, ctypes.c_double, ctypes.c_double]; rsvg.rsvg_handle_render_cairo.argtypes = [ctypes.c_void_p, ctypes.c_void_p]
cairo.cairo_image_surface_get_data.restype = ctypes.c_void_p; cairo.cairo_image_surface_get_data.argtypes = [ctypes.c_void_p]; cairo.cairo_surface_flush.argtypes = [ctypes.c_void_p]
cairo.cairo_destroy.argtypes = [ctypes.c_void_p]; cairo.cairo_surface_destroy.argtypes = [ctypes.c_void_p]; gobj.g_object_unref.argtypes = [ctypes.c_void_p]
import numpy as np
for line in sys.stdin:
    a = line.split()
    if len(a) < 5: continue
    svg, out, w, h, s = a[0], a[1], float(a[2]), float(a[3]), float(a[4]); W, H = int(w * s), int(h * s)
    d = open(svg, 'rb').read(); err = ctypes.c_void_p(); hd = rsvg.rsvg_handle_new_from_data(d, len(d), ctypes.byref(err))
    if not hd: sys.exit('rsvg parse failed ' + svg)
    sf = cairo.cairo_image_surface_create(0, W, H); cr = cairo.cairo_create(sf); cairo.cairo_scale(cr, s, s); rsvg.rsvg_handle_render_cairo(hd, cr); cairo.cairo_surface_flush(sf)
    buf = np.ctypeslib.as_array(ctypes.cast(cairo.cairo_image_surface_get_data(sf), ctypes.POINTER(ctypes.c_uint8)), shape=(H, W, 4)).astype(np.float32)
    al = buf[..., 3:4]; rgb = np.where(al > 0, buf[..., [2, 1, 0]] * 255.0 / np.maximum(al, 1), 0)
    np.concatenate([rgb, al], axis=2).clip(0, 255).astype(np.uint8).tofile(out)
    cairo.cairo_destroy(cr); cairo.cairo_surface_destroy(sf); gobj.g_object_unref(hd); print(out, flush=True)
