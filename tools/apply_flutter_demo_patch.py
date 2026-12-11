#!/usr/bin/env python3
"""Demo-only HR login for the public mock web build (does not touch Interna git)."""
from __future__ import annotations

import sys
from pathlib import Path

MARKER = "_demoLoginEmail"
FIELD = "  // Demo site only: remember the last mock sign-in to switch HR on /me.\n  String _demoLoginEmail = '';\n"
LOGIN_LINE = "    _demoLoginEmail = request.email.trim().toLowerCase();\n"
ME_BLOCK = """    if (_demoLoginEmail.startsWith('hr')) {
      json['role'] = 'hr';
      json['email'] = _demoLoginEmail;
      json['full_name'] = 'Demo HR';
    }
"""


def main() -> None:
    path = Path(sys.argv[1])
    text = path.read_text(encoding="utf-8")
    if MARKER in text:
        print(f"already patched: {path}")
        return

    needle = "  int _reportSequence = 0;\n"
    if needle not in text:
        sys.exit(f"unexpected file layout: missing report sequence in {path}")
    text = text.replace(needle, needle + "\n" + FIELD, 1)

    needle = "    }\n    return _jsonResponse(await _loadAuthTokenJson());\n  }\n\n  ResponseBody _handleResetPassword"
    repl = (
        "    }\n"
        + LOGIN_LINE
        + "    return _jsonResponse(await _loadAuthTokenJson());\n  }\n\n  ResponseBody _handleResetPassword"
    )
    if needle not in text:
        sys.exit("unexpected file layout: login handler")
    text = text.replace(needle, repl, 1)

    needle = "      },\n    );\n    return _jsonResponse(json);\n  }\n\n  Future<ResponseBody> _handleGetStudentProfile"
    repl = "      },\n    );\n" + ME_BLOCK + "    return _jsonResponse(json);\n  }\n\n  Future<ResponseBody> _handleGetStudentProfile"
    if needle not in text:
        sys.exit("unexpected file layout: getMe handler")
    text = text.replace(needle, repl, 1)

    path.write_text(text, encoding="utf-8")
    print(f"patched {path}")


if __name__ == "__main__":
    main()