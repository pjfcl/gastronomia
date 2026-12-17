#!r6rs
(import (rnrs base)
        (rnrs io simple)
        (rnrs files)
        (rnrs lists))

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
;; Extração de secção e slug a partir de md/<seccao>/<ficheiro>.md
;; ============================================================================

(define (normalize-path p)
  (if (string-starts-with? p "./")
      (substring p 2 (string-length p))
      p))

(define (extract-section path)
  (let ((parts (string-split-char (normalize-path path) #\/)))
    (if (>= (length parts) 2)
        (list-ref parts 1)
        "geral")))

(define (extract-slug path)
  (let* ((parts (string-split-char (normalize-path path) #\/))
         (fname (if (null? parts) "" (list-ref parts (- (length parts) 1)))))
    (if (string-ends-with? fname ".md")
        (substring fname 0 (- (string-length fname) 3))
        fname)))

;; ============================================================================
;; Parser simples de YAML frontmatter (escalares + listas com '- ')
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
         (char-whitespace? (string-ref line 0)))))

(define (list-item-value line)
  (let ((t (string-trim-both line)))
    (unquote-scalar (substring t 2 (string-length t)))))

(define (parse-key-val line)
  (let ((colon (string-index-of line #\: 0)))
    (if (not colon)
        #f
        (let ((k (string-trim-both (substring line 0 colon)))
              (v (string-trim-both (substring line (+ colon 1) (string-length line)))))
          (if (string=? k "")
              #f
              (cons k v))))))

(define (meta-get-string meta key default)
  (let ((pair (assoc key meta)))
    (if (and pair (string? (cdr pair)) (not (string=? (cdr pair) "")))
        (cdr pair)
        default)))

(define (meta-get-list meta key)
  (let ((pair (assoc key meta)))
    (if (and pair (list? (cdr pair)))
        (cdr pair)
        '())))

;; Devolve (frontmatter-alist . body-string)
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

(define (doc->json path)
  (let* ((clean-path (normalize-path path))
         (raw (read-all-text clean-path))
         (trimmed (string-trim-both raw)))
    ;; Ignora ficheiros vazios ou rascunhos de 1-2 bytes (ex.: teste.md)
    (if (<= (string-length trimmed) 2)
        #f
        (let* ((section (extract-section clean-path))
               (slug (extract-slug clean-path))
               (parsed (split-frontmatter raw))
               (meta (car parsed))
               (body (cdr parsed))
               (title (let ((t (meta-get-string meta "title" "")))
                        (if (string=? t "")
                            (meta-get-string meta "titulo" slug)
                            t)))
               (category (meta-get-string meta "category" "geral"))
               (author (meta-get-string meta "author" "Paulo Furtado Lopes"))
               (date (meta-get-string meta "date" ""))
               (summary (meta-get-string meta "summary" ""))
               (image (meta-get-string meta "image" ""))
               (local (meta-get-string meta "local" ""))
               (yield (let ((y (meta-get-string meta "yield" "")))
                        (if (string=? y "") (meta-get-string meta "rendimento" "") y)))
               (prep-time (meta-get-string meta "prep_time" ""))
               (cook-time (meta-get-string meta "cook_time" ""))
               (source (let ((s (meta-get-string meta "source" "")))
                         (if (string=? s "") (meta-get-string meta "origem" "") s)))
               (ing-raw (let ((ing (meta-get-list meta "ingredients")))
                          (if (null? ing) (meta-get-list meta "ingredientes") ing)))
               (ingredients (ensure-list ing-raw)))
          (string-append
           "  {\n"
           "    \"path\": " (json-str clean-path) ",\n"
           "    \"section\": " (json-str section) ",\n"
           "    \"slug\": " (json-str slug) ",\n"
           "    \"title\": " (json-str title) ",\n"
           "    \"category\": " (json-str category) ",\n"
           "    \"author\": " (json-str author) ",\n"
           "    \"date\": " (json-str date) ",\n"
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

(define (write-manifest out-path md-files)
  (let* ((entries (filter string? (map doc->json md-files)))
         (json-body (string-append "[\n"
                                   (string-join-with entries ",\n")
                                   "\n]\n")))
    (when (file-exists? out-path)
      (delete-file out-path))
    (let ((out (open-output-file out-path)))
      (display json-body out)
      (close-output-port out))))

;; ============================================================================
;; Ponto de entrada: recebe argumentos da linha de comandos (ficheiros .md)
;; ============================================================================

(let* ((args (command-line))
       (md-files (if (null? args) '() (cdr args))))
  (write-manifest "manifest.json" md-files))
