window.CB415_DATA = {
  meta: {
    curso: "CB415 · Programación Digital Aplicada a la Ingeniería Civil",
    facultad: "FIC – Universidad Nacional de Ingeniería",
    docente: "Cátedra CB415 (guía independiente de repaso)",
    examen: "Examen Sustitutorio / Final (Lenguaje C · 110 min · 20 pts)",
    reglas: "Sin apuntes, sin USB, sin celular, sin navegador. Grabar: CB415X_EXS_#MESA_ApellidoPaterno.c"
  },
  rubric: [
    { step: "01", pts: 4, fn: "int LEER_DATOS(struct ... v[])", desc: "Abrir .TXT con fopen(\"r\"), validar NULL, leer con fscanf en bucle, cerrar con fclose y retornar n.", tone: "emerald" },
    { step: "02", pts: 6, fn: "void CALCULAR_...(struct ... v[], int n)", desc: "Recorrer arreglo, aplicar fórmulas de Ing. Civil (sqrt, fabs) y usar strcpy() para asignar estado.", tone: "amber" },
    { step: "03", pts: 5, fn: "void ORDENAR_...(struct ... v[], int n)", desc: "Ordenar descendente/ascendente por magnitud + DESEMPATE alfabético con strcmp(id1, id2) > 0.", tone: "violet" },
    { step: "04", pts: 5, fn: "void REPORTE_...(struct ... v[], int n)", desc: "Mostrar tabla formateada (%.2f, %s) en pantalla o escribir REPORTE.TXT con fopen(\"w\") y fprintf.", tone: "coral" }
  ],
  topics: [
    {
      id: "structs",
      title: "Estructuras (struct)",
      source: "Registros.pdf · Ejercicios.pdf",
      summary: "Agrupa datos distintos (id, dimensiones, rigidez, estado) bajo un solo tipo. Base obligatoria del examen.",
      code: `struct Barra {\n  char id[20];\n  double A, E, Lx, Ly;\n  double L, k_axial, kb[2][2];\n  char estado[16];\n};\nstruct Barra barras[100];`,
      traps: [
        "No olvidar el punto y coma `;` al cerrar la llave de `struct`.",
        "Para copiar texto a `barras[i].estado` NO se usa `=`; se usa `strcpy(barras[i].estado, \"TRACCION\");`."
      ]
    },
    {
      id: "archivos",
      title: "Archivos de Texto (.TXT)",
      source: "S9–S11 BIC01I · EXS 2026-1",
      summary: "Lee entradas de estructuras/cargas y exporta reportes con `stdio.h`.",
      code: `int LEER_BARRAS(struct Barra v[]) {\n  FILE *f = fopen(\"BARRAS.TXT\", \"r\");\n  if (f == NULL) return 0;\n  int n = 0;\n  while (fscanf(f, \"%s %lf %lf %lf %lf\",\n         v[n].id, &v[n].A, &v[n].E,\n         &v[n].Lx, &v[n].Ly) == 5) {\n    n++;\n  }\n  fclose(f);\n  return n;\n}`,
      traps: [
        "Usar `== 5` (o `!= EOF`) en `fscanf` evita leer una línea fantasma al final del archivo.",
        "NUNCA pongas `&` delante de una cadena (`v[n].id`) en `fscanf`."
      ]
    },
    {
      id: "cadenas",
      title: "Cadenas (char[] y string.h)",
      source: "Cadenas.pdf · Cadenas (1).pdf",
      summary: "Todo string en C termina en `\\0`. Se manipulan con `strcpy`, `strcmp`, `strlen` y `fgets`.",
      code: `#include <string.h>\n// Desempate alfabetico (A antes que B):\nif (strcmp(v[i].id, v[j].id) > 0) {\n  struct Barra aux = v[i];\n  v[i] = v[j];\n  v[j] = aux;\n}`,
      traps: [
        "Si `char s[5] = \"hola\"`, ocupa 5 bytes: `'h','o','l','a','\\0'`.",
        "Comparar dos cadenas con `a == b` compara direcciones de memoria, NO texto. Usa `strcmp(a, b) == 0`."
      ]
    },
    {
      id: "funciones",
      title: "Funciones y Paso de Parámetros",
      source: "Seminario 01 · Semana 03 · Funciones Parte 02",
      summary: "Prototipos arriba de `main()`, paso por valor (copia) vs. punteros/arreglos (modifica el original).",
      code: `// Paso por referencia (devuelve varios valores):\nvoid zapata(float b, float l, float *area, float *per) {\n  *area = b * l;\n  *per  = 2 * (b + l);\n}\n// Llamada en main:\nzapata(2.0, 3.0, &a, &p);`,
      traps: [
        "Los arreglos (`struct Barra v[]`) se pasan automáticamente por referencia: sí modifican el original.",
        "Las variables simples (`int n`, `float x`) se pasan por valor; usa `&` y `*` si quieres cambiarlas."
      ]
    },
    {
      id: "matrices",
      title: "Matrices y Ordenamiento",
      source: "Seminario 04 · Ejercicios.pdf",
      summary: "Matrices cuadradas (triangular superior, desplazamiento) y ordenamiento por criterio + desempate.",
      code: `// Ordenar descendente por k_axial y desempatar por id:\nfor (int i = 0; i < n - 1; i++) {\n  for (int j = i + 1; j < n; j++) {\n    if (v[i].k_axial < v[j].k_axial - 1e-9 ||\n       (fabs(v[i].k_axial - v[j].k_axial) <= 1e-9 &&\n        strcmp(v[i].id, v[j].id) > 0)) {\n      struct Barra t = v[i]; v[i] = v[j]; v[j] = t;\n    }\n  }\n}`,
      traps: [
        "En una matriz triangular superior, los elementos bajo la diagonal principal (`i > j`) deben ser `0`.",
        "Con `double`/`float`, para evitar ruido numérico al comparar igualdad, usa `fabs(a - b) < 1e-6`."
      ]
    },
    {
      id: "recursividad",
      title: "Recursividad",
      source: "Recursividad.pdf · Recursividad (1).pdf",
      summary: "Toda función recursiva exige: (1) Caso base que detiene, y (2) Paso recursivo que reduce el problema.",
      code: `// Canje de bolsas de cemento (Recursividad (1), Ej 01):\nint extra(int vacias, int canje) {\n  if (vacias < canje) return 0;\n  int nuevas = vacias / canje;\n  int sobran = vacias % canje;\n  return nuevas + extra(nuevas + sobran, canje);\n}`,
      traps: [
        "Omitir el caso base provoca recursión infinita y *Stack Overflow*.",
        "Ejercicios clave del profe: canje de cemento, triángulo de sumas `[48]`, y `x1+...+xn = m` (combinación con repetición)."
      ]
    }
  ],
  pastExams: [
    {
      id: "cb415k",
      tag: "REAL · 2026-1",
      title: "CB415-K · Matriz de Rigidez Local de Barras (kb)",
      input: "BARRAS.TXT (id, A cm², E T/cm², Lx m, Ly m) → REPORTE.TXT",
      formula: "L = sqrt(Lx² + Ly²),  C = Lx/L,  S = Ly/L,  k_axial = (A·E)/L,  kb = k_axial · [[C², CS], [CS, S²]]",
      code: `#include <stdio.h>
#include <math.h>
#include <string.h>

#define MAX 100

struct Barra {
  char id[20];
  double A, E, Lx, Ly;
  double L, k_axial;
  double kb[2][2];
};

int LEER_BARRAS(struct Barra v[]) {
  FILE *f = fopen("BARRAS.TXT", "r");
  if (f == NULL) return 0;
  int n = 0;
  while (n < MAX && fscanf(f, "%19s %lf %lf %lf %lf",
         v[n].id, &v[n].A, &v[n].E, &v[n].Lx, &v[n].Ly) == 5) {
    n++;
  }
  fclose(f);
  return n;
}

void CALCULAR_RIGIDEZ(struct Barra v[], int n) {
  for (int i = 0; i < n; i++) {
    v[i].L = sqrt(v[i].Lx * v[i].Lx + v[i].Ly * v[i].Ly);
    if (v[i].L <= 1e-12) continue; // Evita division entre 0 si Lx=Ly=0
    double C = v[i].Lx / v[i].L;
    double S = v[i].Ly / v[i].L;
    v[i].k_axial = (v[i].A * v[i].E) / v[i].L;
    v[i].kb[0][0] = v[i].k_axial * C * C;
    v[i].kb[0][1] = v[i].k_axial * C * S;
    v[i].kb[1][0] = v[i].k_axial * C * S;
    v[i].kb[1][1] = v[i].k_axial * S * S;
  }
}

void ORDENAR_BARRAS(struct Barra v[], int n) {
  for (int i = 0; i < n - 1; i++) {
    for (int j = i + 1; j < n; j++) {
      int swap = 0;
      if (v[i].k_axial < v[j].k_axial - 1e-9) swap = 1;
      else if (fabs(v[i].k_axial - v[j].k_axial) <= 1e-9 &&
               strcmp(v[i].id, v[j].id) > 0) swap = 1;
      if (swap) {
        struct Barra tmp = v[i];
        v[i] = v[j];
        v[j] = tmp;
      }
    }
  }
}

void GENERAR_REPORTE(struct Barra v[], int n) {
  FILE *f = fopen("REPORTE.TXT", "w");
  if (f == NULL) return;
  fprintf(f, "REPORTE DE RIGIDEZ DE BARRAS\\n");
  fprintf(f, "============================\\n");
  for (int i = 0; i < n; i++) {
    fprintf(f, "Barra: %s | Rigidez Axial: %.2f\\n", v[i].id, v[i].k_axial);
    fprintf(f, "Matriz kb:\\n");
    fprintf(f, "  %7.2f  %7.2f\\n", v[i].kb[0][0], v[i].kb[0][1]);
    fprintf(f, "  %7.2f  %7.2f\\n\\n", v[i].kb[1][0], v[i].kb[1][1]);
  }
  fclose(f);
}

int main() {
  struct Barra barras[MAX];
  int n = LEER_BARRAS(barras);
  CALCULAR_RIGIDEZ(barras, n);
  ORDENAR_BARRAS(barras, n);
  GENERAR_REPORTE(barras, n);
  return 0;
}`
    },
    {
      id: "cb415l",
      tag: "REAL · 2026-1",
      title: "CB415-L · Fuerza Interna Axial (Tracción / Compresión)",
      input: "DESPLAZAMIENTOS.TXT → Pantalla",
      formula: "F = (A·E/L) · [C(Uxj − Uxi) + S(Uyj − Uyi)]  |  F>0 TRACCION, F<0 COMPRESION, F=0 NULO",
      code: `#include <stdio.h>
#include <math.h>
#include <string.h>

#define MAX 100

struct Barra {
  char id[20];
  double A, E, Lx, Ly;
  double Uxi, Uyi, Uxj, Uyj;
  double fuerza;
  char estado[16];
};

int LEER_DATOS(struct Barra v[]) {
  FILE *f = fopen("DESPLAZAMIENTOS.TXT", "r");
  if (f == NULL) return 0;
  int n = 0;
  while (n < MAX && fscanf(f, "%19s %lf %lf %lf %lf %lf %lf %lf %lf",
         v[n].id, &v[n].A, &v[n].E, &v[n].Lx, &v[n].Ly,
         &v[n].Uxi, &v[n].Uyi, &v[n].Uxj, &v[n].Uyj) == 9) {
    n++;
  }
  fclose(f);
  return n;
}

void CALCULAR_ESFUERZOS(struct Barra v[], int n) {
  for (int i = 0; i < n; i++) {
    double L = sqrt(v[i].Lx * v[i].Lx + v[i].Ly * v[i].Ly);
    if (L <= 1e-12) continue; // Evita division entre 0 si Lx=Ly=0
    double C = v[i].Lx / L;
    double S = v[i].Ly / L;
    double k = (v[i].A * v[i].E) / L;
    v[i].fuerza = k * (C * (v[i].Uxj - v[i].Uxi) + S * (v[i].Uyj - v[i].Uyi));
    if (v[i].fuerza > 1e-9) strcpy(v[i].estado, "TRACCION");
    else if (v[i].fuerza < -1e-9) strcpy(v[i].estado, "COMPRESION");
    else strcpy(v[i].estado, "NULO");
  }
}

void ORDENAR_CRITICOS(struct Barra v[], int n) {
  for (int i = 0; i < n - 1; i++) {
    for (int j = i + 1; j < n; j++) {
      double fa = fabs(v[i].fuerza), fb = fabs(v[j].fuerza);
      int swap = 0;
      if (fa < fb - 1e-9) swap = 1;
      else if (fabs(fa - fb) <= 1e-9 && strcmp(v[i].id, v[j].id) > 0) swap = 1;
      if (swap) {
        struct Barra tmp = v[i];
        v[i] = v[j];
        v[j] = tmp;
      }
    }
  }
}

void REPORTE_PANTALLA(struct Barra v[], int n) {
  printf("REPORTE DE ESFUERZOS CRITICOS\\n");
  printf("=============================\\n");
  for (int i = 0; i < n; i++) {
    printf("%-10s | %9.2f T | %s\\n", v[i].id, v[i].fuerza, v[i].estado);
  }
}

int main() {
  struct Barra barras[MAX];
  int n = LEER_DATOS(barras);
  CALCULAR_ESFUERZOS(barras, n);
  ORDENAR_CRITICOS(barras, n);
  REPORTE_PANTALLA(barras, n);
  return 0;
}`
    }
  ],
  generatedSimulacros: [
    {
      title: "Simulacro Predictivo #1 · Esfuerzo Normal en Columnas",
      input: "COLUMNAS.TXT (id, P_carga_Ton, base_cm, altura_cm, fc_kgcm2) → REPORTE_COL.TXT",
      rubric: "1) LEER_COLUMNAS (4 pts) · 2) CALCULAR_ESFUERZO (6 pts: σ = P*1000/(b*h) para pasar Ton→kg; OK si σ ≤ 0.45*fc, sino REFORZAR) · 3) ORDENAR_CRITICAS (5 pts: descendente por σ, empate por id) · 4) GENERAR_REPORTE (5 pts).",
      sampleIn: "C-01 45 30 30 210\nC-02 60 25 25 210\nC-03 45 30 30 210",
      sampleOut: "C-02 |  96.00 kg/cm2 | REFORZAR\nC-01 |  50.00 kg/cm2 | OK\nC-03 |  50.00 kg/cm2 | OK"
    },
    {
      title: "Simulacro Predictivo #2 · Carga Muerta + Carga Viva (Ejercicios.pdf)",
      input: "CMUERTA.TXT y CVIVA.TXT (id, carga) → Pantalla",
      rubric: "1) LEER_ARCHIVO (4 pts) · 2) SUMAR_SERVICIO (6 pts: buscar por strcmp y sumar Cm + Cv) · 3) ORDENAR_CARGAS (5 pts: descendente por carga total, empate alfabético) · 4) IMPRIMIR_REPORTE (5 pts).",
      sampleIn: "CMUERTA.TXT: V-02 12.5 / V-01 10.0\nCVIVA.TXT:   V-01 8.0  / V-02 5.5",
      sampleOut: "V-01 |  18.00 T\nV-02 |  18.00 T"
    },
    {
      title: "Simulacro Predictivo #3 · Vigas y Momento Flector Máximo",
      input: "VIGAS.TXT (id, w_Tonm, L_m, tipo [SIMPLE|EMPOTRADA]) → REPORTE_VIGAS.TXT",
      rubric: "1) LEER_VIGAS (4 pts) · 2) CALCULAR_MOMENTO (6 pts: wL²/8.0 si SIMPLE o wL²/12.0 si EMPOTRADA con strcmp) · 3) ORDENAR_VIGAS (5 pts: descendente por Mmax, empate por id) · 4) ESCRIBIR_REPORTE (5 pts).",
      sampleIn: "B-01 4.0 6.0 SIMPLE\nB-02 6.0 6.0 EMPOTRADA",
      sampleOut: "B-01 |  18.00 T·m | SIMPLE\nB-02 |  18.00 T·m | EMPOTRADA"
    }
  ],
  questions: [
    // --- ARCHIVOS (6) ---
    { id: "ARQ1", topic: "archivos", diff: "Fácil", q: "¿Qué valor retorna `fopen(\"BARRAS.TXT\", \"r\")` si el archivo no existe?", opts: ["0 como entero", "EOF", "NULL", "-1"], ans: 2, exp: "`fopen` retorna un puntero `FILE*`; si falla al abrir, devuelve `NULL`." },
    { id: "ARQ2", topic: "archivos", diff: "Media", q: "En `while (fscanf(f, \"%s %lf\", v[n].id, &v[n].A) == 2)`, ¿por qué es mejor `== 2` que `!= EOF`?", opts: ["Es más rápido en GPU", "Evita contar una línea incompleta o vacía al final del .TXT", "Obliga a cerrar el archivo automáticamente", "Convierte float a double"], ans: 1, exp: "Comparar con la cantidad exacta de campos leídos evita incrementar `n` en líneas vacías o corruptas." },
    { id: "ARQ3", topic: "archivos", diff: "Fácil", q: "¿Qué modo de `fopen` se usa en `GENERAR_REPORTE` para crear `REPORTE.TXT` desde cero?", opts: ["\"r\"", "\"w\"", "\"a\"", "\"r+\""], ans: 1, exp: "`\"w\"` (write) crea el archivo si no existe y sobrescribe su contenido previo." },
    { id: "ARQ4", topic: "archivos", diff: "Fácil", q: "¿Qué función se usa para escribir texto formateado dentro de un `FILE *salida`?", opts: ["printf", "scanf", "fprintf", "puts"], ans: 2, exp: "`fprintf(salida, \"formato\", ...)` escribe directamente en el archivo abierto." },
    { id: "ARQ5", topic: "archivos", diff: "Media", q: "¿Qué puede ocurrir si olvidas llamar `fclose(f)` después de escribir en `REPORTE.TXT`?", opts: ["Error de sintaxis", "Parte del texto puede quedarse en el búfer y no guardarse en disco", "Se borra el código .c", "C cambia los double a int"], ans: 1, exp: "`fclose` vacía (*flush*) el búfer de escritura y libera el recurso del sistema operativo." },
    { id: "ARQ6", topic: "archivos", diff: "Difícil", q: "Si `CMUERTA.TXT` y `CVIVA.TXT` tienen elementos en distinto orden, ¿cómo emparejas las cargas correctamente?", opts: ["Sumando índice i con índice i siempre", "Usando strcmp() entre los IDs de ambos arreglos", "Con strlen()", "Ordenando solo por archivo"], ans: 1, exp: "No puedes asumir el mismo orden; debes buscar el mismo `id` con `strcmp(cm[i].id, cv[j].id) == 0`." },

    // --- STRUCTS (6) ---
    { id: "ST1", topic: "structs", diff: "Fácil", q: "¿Cómo se accede al campo `k_axial` del elemento `i` del arreglo `barras`?", opts: ["barras[i]->k_axial", "barras[i].k_axial", "barras.k_axial[i]", "*barras[i].k_axial"], ans: 1, exp: "Cuando el elemento es un `struct` directo (no puntero), se usa el operador punto `.`." },
    { id: "ST2", topic: "structs", diff: "Media", q: "Si `struct Barra b1, b2;` ya están llenos, ¿cuál es válida en C para intercambiarlos?", opts: ["strcpy(b1, b2);", "struct Barra t = b1; b1 = b2; b2 = t;", "b1 == b2;", "swap(b1, b2);"], ans: 1, exp: "En C sí se puede asignar un `struct` completo a otro del mismo tipo (`t = b1`)." },
    { id: "ST3", topic: "structs", diff: "Fácil", q: "¿Qué error tiene `struct Barra { char id[20]; double A; }` sin `;` al final?", opts: ["Ninguno", "Error de compilación por falta de `;`", "Solo da warning", "Convierte A en int"], ans: 1, exp: "Toda declaración de `struct` en C termina obligatoriamente con punto y coma `;`." },
    { id: "ST4", topic: "structs", diff: "Media", q: "Dentro de `CALCULAR_ESFUERZOS`, ¿cómo asignas `\"COMPRESION\"` al campo `char estado[16]`?", opts: ["v[i].estado = \"COMPRESION\";", "strcmp(v[i].estado, \"COMPRESION\");", "strcpy(v[i].estado, \"COMPRESION\");", "v[i].estado == \"COMPRESION\";"], ans: 2, exp: "Las cadenas no admiten asignación directa con `=` después de declararse; se usa `strcpy`." },
    { id: "ST5", topic: "structs", diff: "Media", q: "¿Qué tamaño mínimo debe tener `char estado[...]` para guardar `\"COMPRESION\"`?", opts: ["9", "10", "11", "8"], ans: 2, exp: "`COMPRESION` tiene 10 letras + 1 byte obligatorio para el carácter nulo `\\0` = 11 bytes." },
    { id: "ST6", topic: "structs", diff: "Difícil", q: "En una estructura anidada `struct Persona { struct Telefono tel; };`, ¿cómo accedes al número?", opts: ["p.tel.numero", "p->tel->numero", "p[tel].numero", "p::tel::numero"], ans: 0, exp: "Se encadena el operador punto `.` tantas veces como niveles anidados existan (Registros.pdf pág. 10)." },

    // --- CADENAS (6) ---
    { id: "CA1", topic: "cadenas", diff: "Fácil", q: "¿Qué carácter marca el final de toda cadena válida en lenguaje C?", opts: ["'\\n'", "' '", "'\\0'", "EOF"], ans: 2, exp: "El carácter nulo `'\\0'` (valor ASCII 0) indica dónde termina el string." },
    { id: "CA2", topic: "cadenas", diff: "Fácil", q: "¿Por qué NO se pone `&` en `fscanf(f, \"%s\", v[i].id)`?", opts: ["Porque `%s` es solo para números", "Porque el nombre de un arreglo de `char` ya es una dirección de memoria", "Porque da error solo en Windows", "Porque `%s` ignora punteros"], ans: 1, exp: "En C, el identificador de un array decae automáticamente a un puntero a su primer elemento." },
    { id: "CA3", topic: "cadenas", diff: "Media", q: "¿Qué devuelve `strcmp(\"B-01\", \"B-03\")`?", opts: ["0", "Un número negativo (< 0)", "Un número positivo (> 0)", "NULL"], ans: 1, exp: "Como `'1'` va antes que `'3'` en ASCII, `strcmp` devuelve un valor negativo." },
    { id: "CA4", topic: "cadenas", diff: "Media", q: "Si quieres desempatar ordenando de la `A` a la `Z`, intercambias `v[i]` y `v[j]` (`i < j`) cuando:", opts: ["strcmp(v[i].id, v[j].id) == 0", "strcmp(v[i].id, v[j].id) < 0", "strcmp(v[i].id, v[j].id) > 0", "strlen(v[i].id) > strlen(v[j].id)"], ans: 2, exp: "Si `v[i].id` es mayor lexicográficamente que `v[j].id` (`> 0`), están al revés y deben intercambiarse." },
    { id: "CA5", topic: "cadenas", diff: "Media", q: "¿Qué librería debes incluir para usar `strcpy`, `strcmp` y `strlen`?", opts: ["<stdio.h>", "<stdlib.h>", "<math.h>", "<string.h>"], ans: 3, exp: "Todas las funciones de manipulación de cadenas residen en `<string.h>`." },
    { id: "CA6", topic: "cadenas", diff: "Fácil", q: "¿Cuál es el valor de `strlen(\"CB415\")`?", opts: ["4", "5", "6", "Depende del compilador"], ans: 1, exp: "`strlen` cuenta solo los caracteres visibles antes de `'\\0'` (C, B, 4, 1, 5 → 5)." },

    // --- FUNCIONES (6) ---
    { id: "FU1", topic: "funciones", diff: "Fácil", q: "¿Para qué sirven los prototipos de funciones declarados antes de `main()`?", opts: ["Para hacer el programa más pesado", "Para indicar al compilador el tipo de retorno y parámetros antes de llamarlas", "Para evitar usar `return`", "Para abrir archivos .TXT"], ans: 1, exp: "Permiten colocar la implementación de las funciones debajo de `main()` sin errores de declaración." },
    { id: "FU2", topic: "funciones", diff: "Media", q: "Una función recibe `void inc(int x) { x = x + 1; }` y en `main()` haces `int a = 5; inc(a);`. ¿Cuánto vale `a`?", opts: ["4", "5", "6", "Basura de memoria"], ans: 1, exp: "Paso por valor: `x` es una copia local; `a` en `main()` no cambia (Semana 03.pdf)." },
    { id: "FU3", topic: "funciones", diff: "Media", q: "Si una función en C necesita devolver área y perímetro de una zapata a la vez, ¿qué técnica usa?", opts: ["Dos instrucciones `return` seguidas", "Parámetros por referencia con punteros (`float *area, float *per`)", "Solo se puede con `printf`", "Usar `strcmp`"], ans: 1, exp: "En C `return` devuelve un solo valor; para múltiples salidas se pasan punteros (`&area, &per`)." },
    { id: "FU4", topic: "funciones", diff: "Fácil", q: "Al pasar `struct Barra v[]` a `void CALCULAR_RIGIDEZ(struct Barra v[], int n)`, los cambios a `v[i]`:", opts: ["Se pierden al salir de la función", "Se conservan en el arreglo original de `main()`", "Solo se guardan si retornas `v`", "Dan error de tipos"], ans: 1, exp: "En C los arreglos se pasan por referencia (puntero al primer elemento)." },
    { id: "FU5", topic: "funciones", diff: "Media", q: "En C, ¿qué resultado produce `double x = 5 / 2;`?", opts: ["2.5", "2.0", "3.0", "Error de compilación"], ans: 1, exp: "`5` y `2` son enteros, así que `5 / 2` hace división entera (`2`) antes de convertirse a `double`. Usa `5.0 / 2`." },
    { id: "FU6", topic: "funciones", diff: "Media", q: "¿Qué librería se incluye para usar `sqrt()` y `fabs()` en los exámenes `CB415`?", opts: ["<ctype.h>", "<math.h>", "<string.h>", "<limits.h>"], ans: 1, exp: "`sqrt`, `pow`, `fabs`, `sin` y `cos` pertenecen a `<math.h>` (en Linux GCC compilar con `-lm`)." },

    // --- MATRICES Y ORDENAMIENTO (5) ---
    { id: "MA1", topic: "matrices", diff: "Media", q: "En `CB415-L`, ¿qué función se aplica para ordenar por **magnitud absoluta** de la fuerza (tracción o compresión)?", opts: ["sqrt(F)", "fabs(F)", "abs(F) siempre", "pow(F, 1)"], ans: 1, exp: "Para `double`/`float` debes usar `fabs(F)` de `<math.h>`. `abs()` trunca a entero y destruye decimales." },
    { id: "MA2", topic: "matrices", diff: "Fácil", q: "Para que una matriz cuadrada `A[n][n]` sea **triangular superior** (Seminario 04), debe cumplirse:", opts: ["A[i][j] == 0 cuando i < j", "A[i][j] == 0 cuando i > j", "A[i][i] == 0 siempre", "A[i][j] == 1 cuando i == j"], ans: 1, exp: "Todas las entradas **bajo la diagonal principal** (`i > j`) deben ser cero." },
    { id: "MA3", topic: "matrices", diff: "Media", q: "En ordenamiento descendente (`mayor a menor`), para dos elementos `i < j`, ¿qué condición pide intercambio?", opts: ["v[i].k_axial > v[j].k_axial", "v[i].k_axial < v[j].k_axial", "v[i].k_axial == v[j].k_axial", "v[i].id < v[j].id"], ans: 1, exp: "Si el que está antes (`v[i]`) es menor que el que está después (`v[j]`), se intercambian." },
    { id: "MA4", topic: "matrices", diff: "Media", q: "En el ejercicio de `RIGIDEZ.TXT` (Ejercicios.pdf), ¿qué campo se calcula para ordenar matrices?", opts: ["La traza", "El coeficiente máximo de la matriz (max)", "La determinante", "El último elemento"], ans: 1, exp: "Se recorre toda la matriz `K[i][j]` guardando el valor mayor en `m.max` y luego se ordena ascendentemente." },
    { id: "MA5", topic: "matrices", diff: "Difícil", q: "En `CB415-K`, si `Lx = 0` y `Ly = 4`, ¿cuánto valen `C`, `S` y `kb[1][1]` si `k_axial = 2500`?", opts: ["C=1, S=0, kb[1][1]=0", "C=0, S=1, kb[1][1]=2500", "C=0.5, S=0.5, kb[1][1]=625", "Indefinido"], ans: 1, exp: "`L = 4`, `C = 0/4 = 0`, `S = 4/4 = 1`, por tanto `kb = 2500 * [[0,0],[0,1]]` (exactamente el ejemplo `B-03` del examen)." },

    // --- RECURSIVIDAD (6) ---
    { id: "RE1", topic: "recursividad", diff: "Fácil", q: "¿Cuáles son las dos partes obligatorias de toda función recursiva correcta?", opts: ["Puntero y archivo", "Caso base y paso recursivo", "Bucle `for` y `switch`", "Ordenamiento y reporte"], ans: 1, exp: "Sin caso base ocurre recursión infinita (*Stack Overflow*); sin reducción no termina nunca (Recursividad.pdf)." },
    { id: "RE2", topic: "recursividad", diff: "Media", q: "En el problema de bolsas de cemento (`presupuesto=1500, precio=25, canje=3`), ¿cuántas bolsas totales usa la obra?", opts: ["80", "86", "89", "90"], ans: 2, exp: "60 iniciales → canjea 60 (20 nuevas) → 20 (6, sobran 2) → 8 (2, sobran 2) → 4 (1, sobra 1). Total = 60+20+6+2+1 = 89." },
    { id: "RE3", topic: "recursividad", diff: "Media", q: "En el **triángulo de sumas** de `A = {1, 2, 3, 4, 5}` (Recursividad (1)), ¿qué valor queda en la cima?", opts: ["15", "32", "48", "60"], ans: 2, exp: "`[1,2,3,4,5]` → `[3,5,7,9]` → `[8,12,16]` → `[20,28]` → `[48]`." },
    { id: "RE4", topic: "recursividad", diff: "Media", q: "¿Qué error ocurre en memoria cuando una función recursiva no alcanza su caso base?", opts: ["Memory leak leve", "Stack Overflow (desbordamiento de pila)", "Division by zero", "File not found"], ans: 1, exp: "Cada llamada ocupa un marco en la pila (*call stack*); al llenarse se produce *Stack Overflow*." },
    { id: "RE5", topic: "recursividad", diff: "Difícil", q: "Para `factorial(4)` con `if (n <= 1) return 1; else return n * factorial(n - 1);`, ¿cuál es la traza correcta?", opts: ["4 + 3 + 2 + 1 = 10", "4 * 3 * 2 * 1 = 24", "4 * 4 = 16", "1"], ans: 1, exp: "Recursión simple: `4 * f(3) = 4 * 3 * f(2) = 4 * 3 * 2 * 1 = 24`." },
    { id: "RE6", topic: "recursividad", diff: "Difícil", q: "¿Cómo se traduce `x1 + x2 + ... + xn = m` (volquetes de arena ≥ 0) a fórmula combinatoria?", opts: ["n! / m!", "C(m + n - 1, n - 1)", "m^n", "n * m"], ans: 1, exp: "Barras y estrellas: para `n=5, m=20` → `C(24, 4) = 10,626` soluciones (valor exacto del PDF del profe)." }
  ],
  fundamentals: [
    {
      id: "f-struct",
      order: "01",
      tone: "emerald",
      title: "Estructuras (struct): tu ficha técnica",
      tagline: "En vez de crear 8 arreglos sueltos que se desordenan, guardas todo junto en una sola caja.",
      analogy: "Piensa en una **ficha de matrícula**: cada estudiante tiene nombre, código y promedio. En el examen, cada barra es una ficha (`struct Barra`) y `barras[100]` es el archivador con hasta 100 fichas.",
      why: "Cuando ordenes en el Paso 3, con un solo intercambio (`tmp = v[i]; v[i] = v[j]; v[j] = tmp;`) mueves el `id`, `A`, `E`, `L` y `k_axial` juntos sin mezclar datos de otra barra.",
      visual: [
        "struct Barra  ──>  es el MOLDE (termina en ;)",
        "barras[0]     ──>  [ id:\"B-01\" | A:5 | E:2000 | L:4.0 | k:2500 ]",
        "barras[0].A   ──>  el punto (.) entra al campo A de la ficha 0"
      ],
      annotatedCode: `// 1) Defines el molde ARRIBA de main()
struct Barra {
  char id[20];      // Texto: hasta 19 letras + 1 marca final ('\\0')
  double A, E;      // Decimales de alta precision
  double L, k;      // Aqui guardaras lo que calcules
  char estado[16];  // Texto: "TRACCION", "COMPRESION", "NULO"
};  // <-- ¡SIEMPRE termina en punto y coma!

// 2) En main() creas la lista (archivador) de 100 fichas
struct Barra barras[100];`,
      goldenRule: "Si el enunciado dice que cada elemento tiene 5 datos en el `.TXT`, tu `struct` debe tener esos 5 datos **más** los campos que vas a calcular (`L`, `k_axial`, `estado`)."
    },
    {
      id: "f-archivos",
      order: "02",
      tone: "amber",
      title: "Archivos (.TXT): leer entrada y guardar reporte",
      tagline: "El archivo vive en el disco; tu programa lo abre, copia los datos a la RAM y lo cierra.",
      analogy: "Es como sacar un cuaderno de la mochila (`fopen`), leer línea por línea (`fscanf`), y volver a guardarlo (`fclose`). Si no lo cierras al escribir, se puede quedar el texto a medias.",
      why: "Casi todos los exámenes CB415 leen de `BARRAS.TXT` o `DESPLAZAMIENTOS.TXT` (4 pts) y escriben en `REPORTE.TXT` (5 pts). Son 9 puntos regalados si dominas las 4 funciones.",
      visual: [
        "DISCO (BARRAS.TXT)  ── fopen(\"r\") ──>  fscanf == N  ──>  barras[n] (RAM)",
        "barras[i] (RAM)     ── fopen(\"w\") ──>  fprintf      ──>  DISCO (REPORTE.TXT)",
        "¡Siempre validar if (f == NULL) y siempre llamar fclose(f)!"
      ],
      annotatedCode: `int LEER_BARRAS(struct Barra v[]) {
  // FILE *f es un puntero (referencia) al archivo abierto:
  FILE *f = fopen("BARRAS.TXT", "r");  // "r" = read (leer)
  if (f == NULL) return 0;             // Si no existe, no explota
  int n = 0;                           // Contador de filas leidas

  // %19s deja 1 espacio libre para la marca final de texto '\\0'
  // fscanf devuelve cuantos datos logro leer (aqui esperamos 3):
  while (fscanf(f, "%19s %lf %lf",
         v[n].id, &v[n].A, &v[n].E) == 3) {
    n++;  // Solo avanza si la linea vino COMPLETA
  }
  fclose(f);  // Vacia el bufer y libera el archivo
  return n;   // Devuelve cuantas barras hay en total
}`,
      goldenRule: "En `fscanf`, `%lf` (con `l`) es para `double`, `%f` es para `float`, `%d` para `int`, y `%s` para `char[]`. **Todo lleva `&` menos `char[]`.**"
    },
    {
      id: "f-cadenas",
      order: "03",
      tone: "violet",
      title: "Cadenas (char[] y string.h): cómo no fallar con texto",
      tagline: "En C el texto no es un tipo mágico: es una fila de letras terminada en `'\\0'`.",
      analogy: "Imagina vagones de tren: cada letra ocupa 1 vagón y al final siempre va un vagón vacío de freno (`'\\0'`). Por eso `\"HOLA\"` necesita **5** espacios, no 4.",
      why: "En el examen necesitas dos operaciones fijas de `<string.h>`: **copiar** un estado (`strcpy`) y **comparar** dos códigos para desempatar (`strcmp`).",
      visual: [
        "char estado[11] = \"COMPRESION\";",
        "[C][O][M][P][R][E][S][I][O][N][\\0]  -->  10 letras + 1 '\\0' = 11 bytes",
        "Copiar:   strcpy(destino, \"TEXTO\");   (NO uses =)",
        "Comparar: strcmp(a, b) == 0           (NO uses ==)"
      ],
      annotatedCode: `#include <string.h>  // Obligatoria para strcpy, strcmp, strlen

// 1) Asignar texto a un campo del struct:
strcpy(v[i].estado, "TRACCION");   // Correcto
// v[i].estado = "TRACCION";       // ERROR de compilacion

// 2) Comparar dos cadenas (orden alfabetico):
// strcmp(a, b) < 0  -->  a va ANTES que b ("B-01" < "B-03")
// strcmp(a, b) == 0 -->  a y b son IGUALES
// strcmp(a, b) > 0  -->  a va DESPUES que b (hay que intercambiar)`,
      goldenRule: "Cada vez que escribas una cadena en tu `struct` (como `estado` o `id`), pregúntate: **¿incluí `<string.h>` arriba?**"
    },
    {
      id: "f-funciones",
      order: "04",
      tone: "coral",
      title: "Funciones y parámetros: cuándo se modifica el original",
      tagline: "Cada función resuelve una sola tarea del examen (`LEER`, `CALCULAR`, `ORDENAR`, `REPORTE`).",
      analogy: "Pasar un `int` es darle una **fotocopia** a un amigo (si raya la copia, tu hoja sigue intacta). Pasar un **arreglo (`v[]`)** o un **puntero (`*x`)** es darle tu **hoja original**.",
      why: "Por eso `CALCULAR_RIGIDEZ(barras, n)` puede ser `void` (no necesita `return`): al modificar `v[i].k_axial`, cambia directamente el arreglo `barras` de `main()`.",
      visual: [
        "void f(int x)       ──>  COPIA (valor): el original NO cambia",
        "void f(struct B v[])──>  ORIGINAL (arreglo): v[i] SI cambia",
        "&var = 'direccion de var'  |  *p = 'contenido en esa direccion'"
      ],
      annotatedCode: `// Prototipos (avisan al compilador que existen abajo):
int LEER_BARRAS(struct Barra v[]);
void CALCULAR_RIGIDEZ(struct Barra v[], int n);

// Division segura en C:
double mal  = 5 / 2;     // Da 2.0 (division entera) ¡TRAMPA!
double bien = 5.0 / 2;   // Da 2.5 (al menos uno lleva decimal)

// Para multiples resultados desde una funcion:
void area_perimetro(double b, double h, double *area, double *per) {
  *area = b * h;
  *per  = 2.0 * (b + h);
}`,
      goldenRule: "Si una variable es `double` y divides constantes enteras (`1/2`, `5/2`, `w*L/8`), escribe siempre **`.0`** (`1.0/2.0`, `8.0`) o asegúrate de que el numerador sea `double`."
    },
    {
      id: "f-ordenar",
      order: "05",
      tone: "emerald",
      title: "Ordenamiento + desempate: la técnica de los 2 vasos",
      tagline: "Comparas cada posición `i` con las que siguen `j = i + 1` y las intercambias si están al revés.",
      analogy: "Si tienes jugo en el vaso A y agua en el vaso B, no puedes pasarlos directo sin mezclarlos: necesitas un **tercer vaso vacío (`tmp`)**. Eso es el `swap`.",
      why: "El Paso 3 del examen vale **5 pts**: casi siempre pide ordenar de **mayor a menor** y **desempatar alfabéticamente** por `id`. La fórmula exacta es la misma en todos los exámenes.",
      visual: [
        "Descendente (mayor a menor):  v[i].val < v[j].val",
        "Ascendente  (menor a mayor):  v[i].val > v[j].val",
        "Empate real (con decimales):  fabs(v[i].val - v[j].val) <= 1e-9",
        "Desempate A → Z:              && strcmp(v[i].id, v[j].id) > 0"
      ],
      annotatedCode: `void ORDENAR(struct Barra v[], int n) {
  for (int i = 0; i < n - 1; i++) {
    for (int j = i + 1; j < n; j++) {
      int cambiar = 0;

      // Criterio principal: DESCENDENTE por k_axial
      if (v[i].k_axial < v[j].k_axial - 1e-9) {
        cambiar = 1;
      }
      // Empate numerico -> desempate alfabetico A -> Z
      else if (fabs(v[i].k_axial - v[j].k_axial) <= 1e-9 &&
               strcmp(v[i].id, v[j].id) > 0) {
        cambiar = 1;
      }

      if (cambiar) {
        struct Barra tmp = v[i];  // Vaso vacio
        v[i] = v[j];
        v[j] = tmp;
      }
    }
  }
}`,
      goldenRule: "Memoriza el patrón **menor que (`<`) para descendente** y **mayor que (`>`) para ascendente**; y nunca compares `double` con `==` directo: usa `fabs(a - b) <= 1e-9` (`1e-9` es `0.000000001`, una tolerancia para evitar ruido de decimales)."
    },
    {
      id: "f-recursividad",
      order: "06",
      tone: "amber",
      title: "Recursividad: una función que se llama a sí misma",
      tagline: "Divide un problema grande en una versión más pequeña hasta llegar a un caso obvio que se detiene.",
      analogy: "Como abrir **muñecas rusas**: cada vez abres una más pequeña hasta llegar a la última que ya no se abre (**caso base**). Si nunca terminara, desbordas la mesa (*Stack Overflow*).",
      why: "En los PDFs del profe (`Recursividad.pdf` y `Recursividad (1).pdf`) repiten 3 clásicos: **factorial**, **canje de bolsas de cemento** y **triángulo de sumas**.",
      visual: [
        "1. Caso base (FRENA):       if (vacias < canje) return 0;",
        "2. Paso recursivo (REDUCE): nuevas = vacias / canje;",
        "   sobran = vacias % canje; return nuevas + extra(nuevas + sobran, canje);"
      ],
      annotatedCode: `// Traza de factorial(4):
// factorial(4) -> 4 * factorial(3)
// factorial(3) -> 3 * factorial(2)
// factorial(2) -> 2 * factorial(1)
// factorial(1) -> 1   <-- CASO BASE (frena y regresa multiplicando)
int factorial(int n) {
  if (n <= 1) return 1;            // 1) Caso base
  return n * factorial(n - 1);     // 2) Paso recursivo (n se achica)
}

// Canje de cemento (Recursividad (1)):
int bolsas_extra(int vacias, int canje) {
  if (vacias < canje) return 0;    // Ya no alcanza para canjear
  int nuevas = vacias / canje;     // Bolsas gratis obtenidas
  int sobran = vacias % canje;     // Bolsas que no alcanzaron
  return nuevas + bolsas_extra(nuevas + sobran, canje);
}`,
      goldenRule: "Antes de escribir una recursiva, responde dos preguntas: **(1) ¿cuándo paro?** (`if`) y **(2) ¿qué número se hace más chico en cada llamada?**"
    }
  ],
  recipeSteps: [
    {
      step: "0",
      title: "Esqueleto + librerías + struct",
      time: "2 min",
      ask: "¿Qué columnas trae el `.TXT` y qué valores debo calcular?",
      changes: "Solo cambias el nombre del `struct` y sus campos.",
      code: `#include <stdio.h>   // printf, scanf, FILE, fopen, fscanf, fprintf, fclose
#include <math.h>    // sqrt, fabs, pow
#include <string.h>  // strcpy, strcmp, strlen
#define MAX 100      // Constante: maximo 100 elementos en la lista

struct Elemento {
  char id[20];
  double dato1, dato2;   // <-- lo que lees del .TXT
  double resultado;      // <-- lo que calculas
  char estado[16];       // <-- si te piden clasificar
};`
    },
    {
      step: "1",
      title: "Función LEER (4 pts)",
      time: "3 min",
      ask: "¿Cómo se llama el archivo de entrada y cuántos datos tiene cada fila?",
      changes: "El nombre del `.TXT`, el formato (`%s %lf ...`) y el número `== N`.",
      code: `int LEER_DATOS(struct Elemento v[]) {
  FILE *f = fopen("ENTRADA.TXT", "r");
  if (f == NULL) return 0;
  int n = 0;
  while (n < MAX && fscanf(f, "%19s %lf %lf",
         v[n].id, &v[n].dato1, &v[n].dato2) == 3) {
    n++;
  }
  fclose(f);
  return n;
}`
    },
    {
      step: "2",
      title: "Función CALCULAR (6 pts)",
      time: "4 min",
      ask: "¿Qué fórmula física/civil aplica y hay texto de clasificación?",
      changes: "La fórmula matemática y los `if / else if / else` con `strcpy`.",
      code: `void CALCULAR(struct Elemento v[], int n) {
  for (int i = 0; i < n; i++) {
    v[i].resultado = sqrt(v[i].dato1 * v[i].dato1 + v[i].dato2 * v[i].dato2);
    if (v[i].resultado > 1e-9)       strcpy(v[i].estado, "OK");
    else if (v[i].resultado < -1e-9) strcpy(v[i].estado, "ALERTA");
    else                             strcpy(v[i].estado, "NULO");
  }
}`
    },
    {
      step: "3",
      title: "Función ORDENAR (5 pts)",
      time: "3 min",
      ask: "¿Ordena de mayor a menor o menor a mayor? ¿Usa valor absoluto?",
      changes: "`<` (descendente) o `>` (ascendente), y `fabs(...)` si pide magnitud.",
      code: `void ORDENAR(struct Elemento v[], int n) {
  for (int i = 0; i < n - 1; i++) {
    for (int j = i + 1; j < n; j++) {
      int swap = 0;
      if (v[i].resultado < v[j].resultado - 1e-9) swap = 1;
      else if (fabs(v[i].resultado - v[j].resultado) <= 1e-9 &&
               strcmp(v[i].id, v[j].id) > 0) swap = 1;
      if (swap) {
        struct Elemento tmp = v[i];
        v[i] = v[j];
        v[j] = tmp;
      }
    }
  }
}`
    },
    {
      step: "4",
      title: "Función REPORTE + main() (5 pts)",
      time: "3 min",
      ask: "¿Pide imprimir en pantalla (`printf`) o guardar en `REPORTE.TXT` (`fprintf`)?",
      changes: "El encabezado y las columnas (`%s`, `%.2f`).",
      code: `void REPORTE(struct Elemento v[], int n) {
  FILE *f = fopen("REPORTE.TXT", "w");
  if (f == NULL) return;
  for (int i = 0; i < n; i++) {
    fprintf(f, "%-10s | %8.2f | %s\\n", v[i].id, v[i].resultado, v[i].estado);
  }
  fclose(f);
}

int main() {
  struct Elemento lista[MAX];
  int n = LEER_DATOS(lista);
  CALCULAR(lista, n);
  ORDENAR(lista, n);
  REPORTE(lista, n);
  return 0;
}`
    }
  ],
  fillBlanks: [
    {
      id: "FB1",
      title: "Abrir archivo para lectura",
      prompt: "Completa el modo correcto **con comillas dobles** para abrir `BARRAS.TXT` solo para leerlo:",
      before: 'FILE *f = fopen("BARRAS.TXT", ',
      after: ");",
      answers: ['"r"'],
      wrongHints: {
        "r": "En C los modos de `fopen` van entre comillas dobles: escribe `\"r\"`.",
        "'r'": "Las comillas simples `'r'` son para un solo carácter; `fopen` exige comillas dobles: `\"r\"`."
      },
      hint: "En inglés 'read' empieza con r, y en C los modos de fopen van entre comillas dobles.",
      exp: '`fopen("BARRAS.TXT", "r")` abre el archivo en modo lectura sin modificarlo.'
    },
    {
      id: "FB2",
      title: "Validar archivo inexistente",
      prompt: "Completa la palabra clave que retorna `fopen` cuando no encuentra el archivo:",
      before: "if (f == ",
      after: ") return 0;",
      answers: ["NULL"],
      hint: "En mayúsculas, significa 'puntero vacío' en C.",
      exp: 'Siempre valida `if (f == NULL)` para evitar que el programa se cierre con error de memoria.'
    },
    {
      id: "FB3",
      title: "Leer un double desde archivo",
      prompt: "Escribe el especificador de formato para leer un `double` con `fscanf`:",
      before: 'fscanf(f, "%s ',
      after: '", v[n].id, &v[n].A)',
      answers: ["%lf"],
      wrongHints: {
        "%f": "`%f` es para `float`; para `double` en `fscanf` debes agregar la `l`: `%lf`."
      },
      hint: "l de 'long' + f de 'float', todo en minúsculas.",
      exp: 'En `fscanf`, `%lf` lee un `double` (`%f` es solo para `float`).'
    },
    {
      id: "FB4",
      title: "Asignar texto a un campo char[]",
      prompt: "Completa la función de `<string.h>` para guardar `\"TRACCION\"` en `v[i].estado`:",
      before: "",
      after: '(v[i].estado, "TRACCION");',
      answers: ["strcpy"],
      wrongHints: {
        "strcmp": "`strcmp` sirve para comparar dos textos, no para copiar. Para copiar usa `strcpy`."
      },
      hint: "Viene de 'string copy'.",
      exp: 'En C no se puede hacer `v[i].estado = "TRACCION"`; debes usar `strcpy`.'
    },
    {
      id: "FB5",
      title: "Desempate alfabético A → Z",
      prompt: "Completa **solo el operador** (`<`, `>` o `==`) para intercambiar cuando `v[i].id` va después que `v[j].id`:",
      before: "strcmp(v[i].id, v[j].id) ",
      after: " 0",
      answers: [">"],
      wrongHints: {
        "> 0": "El `0` ya está escrito afuera del recuadro; escribe solo `>`."
      },
      hint: "Si el primero es mayor en el diccionario (orden alfabético), strcmp devuelve un positivo.",
      exp: '`strcmp(a, b) > 0` significa que `a` va después de `b` en orden alfabético.'
    },
    {
      id: "FB6",
      title: "Magnitud absoluta de un double",
      prompt: "Completa la función de `<math.h>` para obtener |F| en `CB415-L`:",
      before: "double fa = ",
      after: "(v[i].fuerza);",
      answers: ["fabs"],
      wrongHints: {
        "abs": "`abs()` solo sirve para enteros (`int`) y corta los decimales. Para `double` usa `fabs`."
      },
      hint: "f de 'floating point' + abs.",
      exp: '`fabs()` conserva los decimales de `double`/`float`; `abs()` los trunca a entero.'
    },
    {
      id: "FB7",
      title: "Cerrar el archivo al terminar",
      prompt: "Escribe la instrucción para guardar lo pendiente en memoria temporal y cerrar `f`:",
      before: "",
      after: "(f);",
      answers: ["fclose"],
      hint: "f de file + close.",
      exp: 'Si olvidas `fclose(f)` al escribir `REPORTE.TXT`, parte del texto puede no guardarse en disco.'
    },
    {
      id: "FB8",
      title: "Caso base de factorial recursivo",
      prompt: "Completa el valor entero que devuelve el caso base cuando `n <= 1`:",
      before: "if (n <= 1) return ",
      after: ";",
      answers: ["1"],
      wrongHints: {
        "1.0": "La función `factorial` devuelve `int` (entero), así que escribe `1` sin decimales."
      },
      hint: "0! = 1 y 1! = 1.",
      exp: 'El caso base de `factorial(n)` siempre retorna `1` para frenar las llamadas recursivas.'
    }
  ]
};
