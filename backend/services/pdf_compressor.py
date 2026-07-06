
import pikepdf
import os

def compress_pdf(input_file):

    output_file = input_file.replace(
        ".pdf",
        "_compressed.pdf"
    )

    pdf = pikepdf.open(input_file)

    pdf.save(output_file,compress_streams=True)

    pdf.close()
    return output_file