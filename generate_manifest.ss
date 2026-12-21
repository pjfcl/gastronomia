#!r6rs
(import (rnrs base)
        (rnrs io simple)
        (rnrs files)
        (rnrs lists)
        (rnrs control)
        (only (chezscheme) directory-list file-directory?))

;; ============================================================================
;; Utilitários de strings e caminhos
;; ============================================================================

(define (string-trim-both s)
  (let* ((n (string-length s))
         (start (let loop ((i 0))
                  (if (and (< i n)
                           (char-whitespace? (string-ref s i)))
                      (loop (+ i 1))
                      i)))
         (end (let loop ((j n))
                (if (and (> j start)
                         (char-whitespace? (string-ref s (- j 1))))
                    (loop (- j 1))
                    j))))
    (substring s start end)))

(define (string-index-of s ch start)
  (let ((n (string-length s)))
    (let loop ((i start))
      (cond ((>= i n) #f)
            ((char=? (string-ref s i) ch) i)
            (else (loop (+ i 1)))))))

(define (string-split-char s ch)
  (let ((n (string-length s)))
    (let loop ((i 0) (start 0) (acc '()))
      (cond ((= i n)
             (reverse (cons (substring s start n) acc)))
            ((char=? (string-ref s i) ch)
             (loop (+ i 1) (+ i 1) (cons (substring s start i) acc)))
            (else
             (loop (+ i 1) start acc))))))

(define (string-join-with lst sep)
  (if (null? lst)
      ""
      (let loop ((rest (cdr lst)) (acc (car lst)))
        (if (null? rest)
            acc
            (loop (cdr rest) (string-append acc sep (car rest)))))))

(define (string-starts-with? s prefix)
  (let ((ns (string-length s))
        (np (string-length prefix)))
    (and (>= ns np)
         (string=? (substring s 0 np) prefix))))

(define (string-ends-with? s suffix)
  (let ((ns (string-length s))
        (np (string-length suffix)))
    (and (>= ns np)
         (string=? (substring s (- ns np) ns) suffix))))

(define (string-downcase-ascii s)
  (list->string (map char-downcase (string->list s))))

(define (string-replace-char s old-ch new-ch)
  (list->string (map (lambda (c) (if (char=? c old-ch) new-ch c))
                     (string->list s))))

(define (path-basename p)
  (let ((parts (string-split-char (normalize-path p) #\/)))
    (if (null? parts) "" (list-ref parts (- (length parts) 1)))))

(define (unquote-scalar val)
  (let* ((t (string-trim-both val))
         (n (string-length t)))
    (if (and (>= n 2)
             (or (and (char=? (string-ref t 0) #\")
                      (char=? (string-ref t (- n 1)) #\"))
                 (and (char=? (string-ref t 0) #\')
                      (char=? (string-ref t (- n 1)) #\'))))
        (substring t 1 (- n 1))
        t)))

(define (ensure-string val)
  (if (string? val) val ""))

(define (ensure-list val)
  (if (list? val) val '()))

(define (remove-duplicates lst)
  (let loop ((rest lst) (acc '()))
    (cond ((null? rest) (reverse acc))
          ((member (car rest) acc) (loop (cdr rest) acc))
          (else (loop (cdr rest) (cons (car rest) acc))))))

(define (json-escape raw-val)
  (let* ((s (ensure-string raw-val))
         (n (string-length s)))
    (let loop ((i 0) (out '()))
      (if (= i n)
          (list->string (reverse out))
          (let ((c (string-ref s i)))
            (cond ((char=? c #\")
                   (loop (+ i 1) (append '(#\" #\\) out)))
                  ((char=? c #\\)
                   (loop (+ i 1) (append '(#\\ #\\) out)))
                  ((char=? c #\newline)
                   (loop (+ i 1) (append '(#\n #\\) out)))
                  ((char=? c #\return)
                   (loop (+ i 1) out))
                  ((char=? c #\tab)
                   (loop (+ i 1) (append '(#\t #\\) out)))
                  (else
                   (loop (+ i 1) (cons c out)))))))))

(define (json-str val)
  (string-append "\"" (json-escape val) "\""))

(define (json-str-list lst)
  (string-append "["
                 (string-join-with (map json-str (ensure-list lst)) ", ")
                 "]"))

;; ============================================================================
;; Canonização de categorias (singular -> plural)
;; ============================================================================

(define category-canonical-map
  '(;; Receitas & Técnicas
    ("base" . "bases")
    ("bases" . "bases")
    ("manteiga" . "manteigas")
    ("manteigas" . "manteigas")
    ("fundo" . "fundos")
    ("fundos" . "fundos")
    ("caldo" . "caldos")
    ("caldos" . "caldos")
    ("molho" . "molhos")
    ("molhos" . "molhos")
    ("sopa" . "sopas")
    ("sopas" . "sopas")
    ("marinada" . "marinadas")
    ("marinadas" . "marinadas")
    ("salmoura" . "salmouras")
    ("salmouras" . "salmouras")
    ("conserva" . "conservas")
    ("conservas" . "conservas")
    ("guarnicao" . "guarnições")
    ("guarnição" . "guarnições")
    ("guarnicoes" . "guarnições")
    ("guarnições" . "guarnições")
    ("massa" . "massas")
    ("massas" . "massas")
    ("pão" , "pão")
    ("peixe" . "peixes")
    ("peixes" . "peixes")
    ("carne" . "carnes")
    ("carnes" . "carnes")
    ("sobremesa" . "sobremesas")
    ("sobremesas" . "sobremesas")
    ("sumo" . "sumos")
    ("sumos" . "sumos")
    ("extracao" . "extrações")
    ("extração" . "extrações")
    ("extracoes" . "extrações")
    ("extrações" . "extrações")
    ("arroz" . "arroz")
    ("geral" . "geral")
    ;; Ofício & Sobre
    ("cronica" . "crónicas")
    ("crónica" . "crónicas")
    ("cronicas" . "crónicas")
    ("crónicas" . "crónicas")
    ("meditacao" . "meditações")
    ("meditação" . "meditações")
    ("meditacoes" . "meditações")
    ("meditações" . "meditações")
    ("nota" . "notas-de-campo")
    ("notas" . "notas-de-campo")
    ("nota-de-campo" . "notas-de-campo")
    ("notas-de-campo" . "notas-de-campo")
    ("tecnica" . "técnicas")
    ("técnica" . "técnicas")
    ("tecnicas" . "técnicas")
    ("técnicas" . "técnicas")
    ("canon" . "cânones")
    ("canone" . "cânones")
    ("cânone" . "cânones")
    ("canones" . "cânones")
    ("cânones" . "cânones")
    ("principio" . "princípios")
    ("princípio" . "princípios")
    ("principios" . "princípios")
    ("princípios" . "princípios")
    ("manifesto" . "manifestos")
    ("manifestos" . "manifestos")
    ("autor" . "autor")))

(define (canonicalize-category raw)
  (let* ((trimmed (string-trim-both (ensure-string raw)))
         (lower (string-downcase-ascii trimmed))
         (slug (string-replace-char lower #\space #\-))
         (entry (assoc slug category-canonical-map)))
    (cond (entry (cdr entry))
          ((string=? slug "") "geral")
          (else slug))))

;; ============================================================================
;; Extração de secção e slug a partir de md/<seccao>/<ficheiro>.md
;; ============================================================================

(define (normalize-path p)
  (cond ((string-starts-with? p "./")
         (substring p 2 (string-length p)))
        ((string-starts-with? p "/")
         (substring p 1 (string-length p)))
        (else p)))

(define (extract-section path)
  (let ((parts (string-split-char (normalize-path path) #\/)))
    (if (>= (length parts) 2)
        (list-ref parts 1)
        "geral")))

(define (extract-slug path)
  (let ((fname (path-basename path)))
    (if (string-ends-with? fname ".md")
        (substring fname 0 (- (string-length fname) 3))
        fname)))

;; ============================================================================
;; Descoberta e resolução de imagens em img/**
;; ============================================================================

(define (collect-image-files root)
  (if (not (file-exists? root))
      '()
      (let walk ((dir (normalize-path root)) (acc '()))
        (let ((entries (guard (ex [else '()]) (directory-list dir))))
          (let loop ((rest entries) (out acc))
            (if (null? rest)
                out
                (let* ((name (car rest))
                       (full (string-append dir "/" name)))
                  (cond ((or (string=? name ".") (string=? name ".."))
                         (loop (cdr rest) out))
                        ((guard (ex [else #f]) (file-directory? full))
                         (loop (cdr rest) (walk full out)))
                        (else
                         (loop (cdr rest) (cons full out)))))))))))

(define (build-image-index root)
  (map (lambda (full-path)
         (cons (string-downcase-ascii (path-basename full-path)) full-path))
       (collect-image-files root)))

(define (resolve-image raw-img section category img-index)
  (let ((clean (string-trim-both (ensure-string raw-img))))
    (cond ((string=? clean "") "")
          ((or (string-starts-with? clean "http://")
               (string-starts-with? clean "https://")
               (string-starts-with? clean "data:"))
           clean)
          ((string-index-of clean #\/ 0)
           (normalize-path clean))
          (else
           (let* ((target (string-downcase-ascii clean))
                  (preferred-sec (string-append "img/" (string-downcase-ascii section) "/"))
                  (preferred-cat (string-append "img/" (string-downcase-ascii section) "/"
                                                (string-downcase-ascii category) "/"))
                  (matches (map cdr
                                (filter (lambda (pair)
                                          (string=? (car pair) target))
                                        img-index))))
             (cond ((find (lambda (p) (string-starts-with? (string-downcase-ascii p) preferred-cat)) matches)
                    => (lambda (x) x))
                   ((find (lambda (p) (string-starts-with? (string-downcase-ascii p) preferred-sec)) matches)
                    => (lambda (x) x))
                   ((not (null? matches)) (car matches))
                   (else clean)))))))

;; ============================================================================
;; Parser simples de YAML frontmatter (escalares + listas + CSV, EN/PT)
;; ============================================================================

(define (read-all-text path)
  (let ((p (open-input-file path)))
    (let loop ((chars '()))
      (let ((c (read-char p)))
        (if (eof-object? c)
            (begin
              (close-input-port p)
              (list->string (reverse chars)))
            (loop (cons c chars)))))))

(define (parse-inline-list raw-val)
  (let* ((t (string-trim-both raw-val))
         (n (string-length t)))
    (if (and (>= n 2)
             (char=? (string-ref t 0) #\[)
             (char=? (string-ref t (- n 1)) #\]))
        (let* ((inner (substring t 1 (- n 1)))
               (items (map unquote-scalar (string-split-char inner #\,))))
          (filter (lambda (x) (> (string-length x) 0)) items))
        '())))

(define (line-is-list-item? line)
  (let ((t (string-trim-both line)))
    (and (string-starts-with? t "- ")
         (> (string-length line) 0)
         (char-whitespace? (string-ref line 0)))))

(define (list-item-value line)
  (let ((t (string-trim-both line)))
    (unquote-scalar (substring t 2 (string-length t)))))

(define (parse-key-val line)
  (let ((colon (string-index-of line #\: 0)))
    (if (not colon)
        #f
        (let ((k (string-downcase-ascii (string-trim-both (substring line 0 colon))))
              (v (string-trim-both (substring line (+ colon 1) (string-length line)))))
          (if (string=? k "")
              #f
              (cons k v))))))

(define (meta-get-string-any meta keys default)
  (let loop ((ks keys))
    (if (null? ks)
        default
        (let* ((k (car ks))
               (pair (assoc k meta)))
          (if (and pair (string? (cdr pair)) (not (string=? (cdr pair) "")))
              (cdr pair)
              (loop (cdr ks)))))))

(define (meta-get-list-any meta keys)
  (let loop ((ks keys))
    (if (null? ks)
        '()
        (let* ((k (car ks))
               (pair (assoc k meta)))
          (if (and pair (list? (cdr pair)) (not (null? (cdr pair))))
              (cdr pair)
              (loop (cdr ks)))))))

(define (flatmap proc lst)
  (if (null? lst)
      '()
      (append (proc (car lst)) (flatmap proc (cdr lst)))))

(define (parse-csv-or-list meta keys default-single)
  (let loop ((ks keys))
    (if (null? ks)
        (if (string=? default-single "") '() (list default-single))
        (let* ((k (car ks))
               (lst (meta-get-list-any meta (list k))))
          (if (not (null? lst))
              (filter (lambda (x) (> (string-length x) 0))
                      (flatmap (lambda (s)
                                 (map (lambda (p) (unquote-scalar (string-trim-both p)))
                                      (string-split-char (ensure-string s) #\,)))
                               lst))
              (let ((raw (meta-get-string-any meta (list k) "")))
                (if (string=? raw "")
                    (loop (cdr ks))
                    (let ((parts (map (lambda (s) (unquote-scalar (string-trim-both s)))
                                      (string-split-char raw #\,))))
                      (filter (lambda (x) (> (string-length x) 0)) parts)))))))))

(define (split-frontmatter content)
  (let ((lines (string-split-char content #\newline)))
    (if (or (null? lines)
            (not (string=? (string-trim-both (car lines)) "---")))
        (cons '() content)
        (let loop ((rest (cdr lines))
                   (meta '())
                   (current-list-key #f))
          (cond
            ((null? rest)
             (cons (reverse meta) ""))
            ((string=? (string-trim-both (car rest)) "---")
             (let ((body (string-join-with (cdr rest) "\n")))
               (cons (reverse meta) body)))
            (else
             (let ((line (car rest)))
               (cond
                 ((string=? (string-trim-both line) "")
                  (loop (cdr rest) meta current-list-key))
                 ((string-starts-with? (string-trim-both line) "#")
                  (loop (cdr rest) meta current-list-key))
                 ((and current-list-key (line-is-list-item? line))
                  (let* ((val (list-item-value line))
                         (existing (assoc current-list-key meta))
                         (updated-meta
                          (if existing
                              (map (lambda (entry)
                                     (if (string=? (car entry) current-list-key)
                                         (cons current-list-key
                                               (append (ensure-list (cdr entry)) (list val)))
                                         entry))
                                   meta)
                              (cons (cons current-list-key (list val)) meta))))
                    (loop (cdr rest) updated-meta current-list-key)))
                 (else
                  (let ((kv (parse-key-val line)))
                    (if kv
                        (let ((k (car kv))
                              (v (cdr kv)))
                          (cond
                            ((string=? v "")
                             (loop (cdr rest)
                                   (cons (cons k "") meta)
                                   k))
                            ((and (string-starts-with? v "[")
                                  (string-ends-with? v "]"))
                             (loop (cdr rest)
                                   (cons (cons k (parse-inline-list v)) meta)
                                   #f))
                            (else
                             (loop (cdr rest)
                                   (cons (cons k (unquote-scalar v)) meta)
                                   #f))))
                        (loop (cdr rest) meta #f))))))))))))

;; ============================================================================
;; Formatação de cada documento em JSON
;; ============================================================================

(define (doc->json path img-index)
  (let* ((clean-path (normalize-path path))
         (raw (read-all-text clean-path))
         (trimmed (string-trim-both raw)))
    (if (<= (string-length trimmed) 2)
        #f
        (let* ((section (extract-section clean-path))
               (slug (extract-slug clean-path))
               (parsed (split-frontmatter raw))
               (meta (car parsed))
               (body (cdr parsed))
               (title (meta-get-string-any meta '("title" "titulo" "título") slug))
               (raw-cats (parse-csv-or-list meta '("categories" "categorias" "category" "categoria") "geral"))
               (categories (remove-duplicates (map canonicalize-category raw-cats)))
               (category (if (null? categories) "geral" (car categories)))
               (author (meta-get-string-any meta '("author" "autor") "Paulo Furtado Lopes"))
               (date (meta-get-string-any meta '("date" "data") ""))
               (update (meta-get-string-any meta '("update" "updated" "last_modified" "revisao" "revisão" "atualizacao" "atualização") ""))
               (summary (meta-get-string-any meta '("summary" "resumo") ""))
               (raw-image (meta-get-string-any meta '("image" "imagem") ""))
               (image (resolve-image raw-image section category img-index))
               (local (meta-get-string-any meta '("local" "lugar") ""))
               (yield (meta-get-string-any meta '("yield" "rendimento" "doses") ""))
               (prep-time (meta-get-string-any meta '("prep_time" "tempo_prep" "preparacao" "preparação") ""))
               (cook-time (meta-get-string-any meta '("cook_time" "tempo_cozedura" "cozedura") ""))
               (source (meta-get-string-any meta '("source" "origem" "fonte") ""))
               (ingredients (ensure-list (meta-get-list-any meta '("ingredients" "ingredientes")))))
          (string-append
           "  {\n"
           "    \"path\": " (json-str clean-path) ",\n"
           "    \"section\": " (json-str section) ",\n"
           "    \"slug\": " (json-str slug) ",\n"
           "    \"title\": " (json-str title) ",\n"
           "    \"category\": " (json-str category) ",\n"
           "    \"categories\": " (json-str-list categories) ",\n"
           "    \"author\": " (json-str author) ",\n"
           "    \"date\": " (json-str date) ",\n"
           "    \"update\": " (json-str update) ",\n"
           "    \"summary\": " (json-str summary) ",\n"
           "    \"image\": " (json-str image) ",\n"
           "    \"local\": " (json-str local) ",\n"
           "    \"yield\": " (json-str yield) ",\n"
           "    \"prep_time\": " (json-str prep-time) ",\n"
           "    \"cook_time\": " (json-str cook-time) ",\n"
           "    \"source\": " (json-str source) ",\n"
           "    \"ingredients\": " (json-str-list ingredients) ",\n"
           "    \"body\": " (json-str (string-trim-both body)) "\n"
           "  }")))))

(define (write-manifest out-path md-files img-index)
  (let* ((entries (filter string? (map (lambda (p) (doc->json p img-index)) md-files)))
         (json-body (string-append "[\n"
                                   (string-join-with entries ",\n")
                                   "\n]\n")))
    (when (file-exists? out-path)
      (delete-file out-path))
    (let ((out (open-output-file out-path)))
      (display json-body out)
      (close-output-port out))))

;; ============================================================================
;; Ponto de entrada: recebe ficheiros .md via argumentos CLI
;; ============================================================================

(let* ((args (command-line))
       (md-files (if (null? args) '() (cdr args)))
       (img-index (build-image-index "img")))
  (write-manifest "manifest.json" md-files img-index))
